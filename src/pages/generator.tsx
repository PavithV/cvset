import dynamic from 'next/dynamic'
import Head from 'next/head'
import styled from 'styled-components'

import { Form } from '../components/generator/Form'
import { Header } from '../components/generator/Header'
import { Sidebar } from '../components/generator/Sidebar'

const Preview = dynamic(
  async () => (await import('../components/generator/Preview')).Preview,
  { ssr: false }
)

const Main = styled.main`
  display: grid;
  grid-template-columns: 0.3fr 0.7fr 1fr;
  grid-template-rows: auto 1fr;
  grid-template-areas:
    'header header header'
    'sidebar form preview';
  height: 100vh;
`

export default function GeneratorPage() {
  return (
    <Main>
      <Head>
        <title>Resume Editor - CVset</title>
        {/* empty editor: nothing for search to show */}
        <meta name="robots" content="noindex, follow" />
      </Head>
      <Header />
      <Sidebar />
      <Form />
      <Preview />
    </Main>
  )
}
