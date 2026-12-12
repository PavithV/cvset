// Minimal LaTeX compile server for CVset.
//
// Accepts the same request body as latex-on-http (https://latex.ytotech.com),
// so the app can switch between the two by changing one URL:
//
//   POST /builds/sync
//   { "compiler": "pdflatex" | "xelatex",
//     "resources": [{ "main": true, "content": "<tex>" },
//                   { "path": "fonts/x.ttf", "file": "<base64>" }, ...] }
//
// Responds with the PDF, or with JSON { error, log } if no PDF was produced.

const http = require('http')
const fs = require('fs/promises')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')

const PORT = Number(process.env.PORT) || 8080
// Origins as copied from the address bar, e.g. "https://my-app.vercel.app/".
// A "*" matches one part of a host name, e.g. "https://*.vercel.app".
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '*')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, '').toLowerCase())
  .filter(Boolean)
const RATE_LIMIT_PER_MINUTE = Number(process.env.RATE_LIMIT_PER_MINUTE) || 20
const COMPILE_TIMEOUT_MS = Number(process.env.COMPILE_TIMEOUT_MS) || 90000
const MAX_BODY_BYTES = 20 * 1024 * 1024
const MAX_QUEUED_JOBS = 10
const COMPILERS = ['pdflatex', 'xelatex']
const SAFE_PATH = /^[\w][\w.-]*(\/[\w][\w.-]*)*$/

class HttpError extends Error {
  constructor(status, message, log) {
    super(message)
    this.status = status
    this.log = log
  }
}

// One compile at a time: the free hosting tiers this targets have a
// fraction of a CPU, so parallel runs would only make every request slower.
let queue = Promise.resolve()
let queuedJobs = 0

function enqueue(job) {
  if (queuedJobs >= MAX_QUEUED_JOBS) {
    throw new HttpError(503, 'Too many builds in progress, try again shortly')
  }
  queuedJobs++
  const result = queue.then(job)
  queue = result.catch(() => {}).finally(() => queuedJobs--)
  return result
}

const requestsByClient = new Map()

function checkRateLimit(req) {
  const forwarded = req.headers['x-forwarded-for']
  const client = forwarded
    ? forwarded.split(',')[0].trim()
    : req.socket.remoteAddress
  const now = Date.now()
  const recent = (requestsByClient.get(client) || []).filter(
    (time) => now - time < 60000
  )
  if (recent.length >= RATE_LIMIT_PER_MINUTE) {
    throw new HttpError(429, 'Too many builds, wait a minute and try again')
  }
  recent.push(now)
  requestsByClient.set(client, recent)
}

setInterval(() => {
  const now = Date.now()
  for (const [client, times] of requestsByClient) {
    if (times.every((time) => now - time >= 60000)) {
      requestsByClient.delete(client)
    }
  }
}, 60000).unref()

async function readJson(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) {
      throw new HttpError(413, 'Request body too large')
    }
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'Request body is not valid JSON')
  }
}

function parseBuild(body) {
  const compiler = body.compiler || 'pdflatex'
  if (!COMPILERS.includes(compiler)) {
    throw new HttpError(400, `Unsupported compiler: ${compiler}`)
  }

  const resources = Array.isArray(body.resources) ? body.resources : []
  const main = resources.filter((resource) => resource && resource.main)
  if (main.length !== 1 || typeof main[0].content !== 'string') {
    throw new HttpError(400, 'Exactly one main resource with content needed')
  }

  const files = resources
    .filter((resource) => resource && !resource.main)
    .map((resource) => {
      if (typeof resource.path !== 'string' || !SAFE_PATH.test(resource.path)) {
        throw new HttpError(400, `Invalid resource path: ${resource.path}`)
      }
      if (typeof resource.file === 'string') {
        return {
          path: resource.path,
          data: Buffer.from(resource.file, 'base64')
        }
      }
      if (typeof resource.content === 'string') {
        return { path: resource.path, data: resource.content }
      }
      throw new HttpError(
        400,
        `Resource ${resource.path} has no file or content`
      )
    })

  return { compiler, main: main[0].content, files }
}

function run(compiler, cwd) {
  return new Promise((resolve) => {
    execFile(
      compiler,
      ['-interaction=nonstopmode', '-no-shell-escape', 'main.tex'],
      {
        cwd,
        timeout: COMPILE_TIMEOUT_MS,
        maxBuffer: 10 * 1024 * 1024,
        // Keep \input and \openout inside the build directory
        env: { ...process.env, openin_any: 'p', openout_any: 'p' }
      },
      (error) => resolve(error)
    )
  })
}

async function compile({ compiler, main, files }) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'build-'))
  try {
    await fs.writeFile(path.join(dir, 'main.tex'), main)
    for (const file of files) {
      const target = path.join(dir, file.path)
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.writeFile(target, file.data)
    }

    // Like latex-on-http, keep going past LaTeX errors and return the PDF
    // whenever one was written. A second pass resolves page references.
    let error = await run(compiler, dir)
    const log = () =>
      fs.readFile(path.join(dir, 'main.log'), 'utf8').catch(() => '')
    if (!error?.killed && /Rerun to get/.test(await log())) {
      error = await run(compiler, dir)
    }

    try {
      return await fs.readFile(path.join(dir, 'main.pdf'))
    } catch {
      const message = error?.killed
        ? 'LaTeX compilation timed out'
        : 'LaTeX compilation failed'
      throw new HttpError(400, message, (await log()).slice(-5000))
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
}

function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.some((allowed) => {
    const pattern = allowed
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('[a-z0-9-]*')
    return new RegExp(`^${pattern}$`).test(origin.toLowerCase())
  })
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin
  if (ALLOWED_ORIGINS.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*')
  } else if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  } else if (origin) {
    console.warn(`Blocked request from origin ${origin} (see ALLOWED_ORIGINS)`)
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function parsePath(url) {
  try {
    return new URL(url, 'http://localhost').pathname
  } catch {
    throw new HttpError(400, 'Invalid request URL')
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(req, res)

  try {
    // Inside the try: a malformed request path (e.g. "//[") makes URL throw,
    // and an error thrown outside of it would crash the whole server
    const pathname = parsePath(req.url)
    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      res.end()
    } else if (req.method === 'GET' && pathname === '/health') {
      sendJson(res, 200, { status: 'ok' })
    } else if (req.method === 'POST' && pathname === '/builds/sync') {
      checkRateLimit(req)
      const build = parseBuild(await readJson(req))
      const pdf = await enqueue(() => compile(build))
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Length': pdf.length
      })
      res.end(pdf)
    } else {
      sendJson(res, 404, { error: 'Not found' })
    }
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: error.message, log: error.log })
    } else {
      console.error(error)
      sendJson(res, 500, { error: 'Internal server error' })
    }
  }
})

// Log instead of exiting, so one bad request cannot stop all builds
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error)
})

server.listen(PORT, () => {
  console.log(`LaTeX compile server listening on port ${PORT}`)
})
