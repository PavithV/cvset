import { useEffect } from 'react'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import { Analytics } from '@vercel/analytics/next'
import { GlobalStyle } from '../components/core/GlobalStyle'
import { wakeCompiler } from '../lib/latex'

function App({ Component, pageProps }: AppProps) {
  useEffect(wakeCompiler, [])

  return (
    <>
      <Head>
        <title>CVset</title>
      </Head>
      <GlobalStyle />
      <Component {...pageProps} />
      <Analytics />
    </>
  )
}

export default App
