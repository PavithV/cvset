import { useState } from 'react'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import { FormProvider, useForm } from 'react-hook-form'
import styled from 'styled-components'

import { Form, initialFormValues } from '../components/generator/Form'
import { Header } from '../components/generator/Header'
import { EditorView, MobileTabs } from '../components/generator/MobileTabs'
import { Sidebar } from '../components/generator/Sidebar'
import { FormValues } from '../types'
import { media } from '../theme'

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

  /* One column at a time: the tabs pick the form or the PDF, and the page
     scrolls as a whole */
  ${media.mobile} {
    display: flex;
    flex-direction: column;
    height: auto;
    min-height: 100vh;

    &[data-view='edit'] > output,
    &[data-view='preview'] > aside,
    &[data-view='preview'] > form {
      display: none;
    }
  }
`

export default function GeneratorPage() {
  const formContext = useForm<FormValues>({ defaultValues: initialFormValues })
  // only used on small screens, see MobileTabs
  const [view, setView] = useState<EditorView>('edit')

  return (
    <Main data-view={view}>
      <Head>
        <title>Resume Editor - CVset</title>
        {/* empty editor: nothing for search to show */}
        <meta name="robots" content="noindex, follow" />
        {/* the ?section= links in the sidebar all show this page */}
        <link rel="canonical" href="https://pavith.runs-on.dev/generator" />
      </Head>
      <Header />
      <MobileTabs view={view} onChange={setView} />
      <FormProvider {...formContext}>
        <Sidebar />
        <Form />
      </FormProvider>
      <Preview />
    </Main>
  )
}
