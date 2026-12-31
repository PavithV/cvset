// @ts-check

/** @type {import('next').NextConfig} **/
const NextConfig = {
  reactStrictMode: true,
  // AVIF is about 20-30 % smaller than WebP for the template previews
  images: {
    formats: ['image/avif', 'image/webp']
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' }
        ]
      }
    ]
  },
  compiler: {
    styledComponents: true
  },
  // Ship template files with the zip API route on serverless hosts (Vercel)
  outputFileTracingIncludes: {
    '/api/generate-source': ['./public/templates/**']
  },
  webpack(config) {
    // The default pdf.js build needs Promise.withResolvers, which older
    // browsers lack (e.g. Safari before 17.4). The legacy build has polyfills.
    config.resolve.alias['pdfjs-dist$'] = 'pdfjs-dist/legacy/build/pdf.mjs'
    return config
  }
}

module.exports = NextConfig
