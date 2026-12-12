import { LaTeXOpts } from '../types'

// A self-hosted compile server (see compiler/), or latex.ytotech.com
const CUSTOM_COMPILER_URL = process.env.NEXT_PUBLIC_LATEX_COMPILER_URL?.replace(
  /\/+$/,
  ''
)
export const COMPILER_URL = CUSTOM_COMPILER_URL || 'https://latex.ytotech.com'

/**
 * Free hosting tiers put the compile server to sleep when idle and take about
 * a minute to wake it, so start waking it as soon as the app loads.
 */
export function wakeCompiler() {
  if (CUSTOM_COMPILER_URL) {
    fetch(`${CUSTOM_COMPILER_URL}/health`).catch(() => {})
  }
}

/** A failed build; status is the HTTP status of the compile server */
export class CompileError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'CompileError'
  }
}

export default async function latex(texDoc: string, opts: LaTeXOpts) {
  const files = [
    ...(opts.inputs || []).map((url) => [url, basename(url)]),
    ...(opts.fonts || []).map((url) => [url, `fonts/${basename(url)}`])
  ]
  const resources = await Promise.all(
    files.map(async ([url, path]) => ({
      path,
      file: await toBase64(await (await fetch(url)).blob())
    }))
  )

  const res = await fetch(`${COMPILER_URL}/builds/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      compiler: opts.cmd,
      resources: [{ main: true, content: texDoc }, ...resources]
    })
  })
  if (!res.ok) {
    throw new CompileError(res.status, await res.text())
  }

  return URL.createObjectURL(await res.blob())
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function basename(url: string) {
  return url.slice(url.lastIndexOf('/') + 1)
}
