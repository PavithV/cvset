import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import styled from 'styled-components'
import { lighten, darken } from 'polished'

import { Logo } from '../components/core/Logo'
import { PrimaryButton, Button } from '../components/core/Button'
import { colors } from '../theme'
import { parseResume } from '../lib/sanitize'
import { COMPILER_URL } from '../lib/latex'
import { TEMPLATE_IDS } from '../lib/templates'

const Wrapper = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-rows: 1fr auto;
`

const Main = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3em 0;
`

const Footer = styled.footer`
  background: ${darken(0.02, colors.background)};
  border-top: 1px solid ${colors.borders};
  min-height: 75px;
  padding: 0 50px;

  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2em;
  font-size: 0.8em;
  color: ${lighten(0.45, colors.background)};

  @media screen and (max-width: 850px) {
    padding: 15px;
    flex-wrap: wrap;
    gap: 0.75em 1.5em;
  }

  a {
    // 24px-tall touch targets on mobile
    display: inline-block;
    padding: 6px 0;
    text-decoration: none;
    color: ${lighten(0.45, colors.background)};
    &:hover {
      text-decoration: underline;
    }
  }
`

const Copyright = styled.span`
  flex: 1;

  @media screen and (max-width: 850px) {
    flex-basis: 100%;
  }
`

const Title = styled.h1`
  margin: 0 0 0.4em;
  font-size: 1.4em;
  font-weight: 500;
`

const Intro = styled.p`
  max-width: 34em;
  margin: 0 1em 1.5em;
  text-align: center;
  line-height: 1.5;
  color: ${lighten(0.55, colors.background)};
`

const Section = styled.section`
  max-width: 34em;
  margin: 2em 1em 0;
  line-height: 1.5;
  color: ${lighten(0.55, colors.background)};

  h2 {
    margin-bottom: 0.5em;
    font-size: 1.1em;
    font-weight: 500;
    color: ${colors.foreground};
  }

  ol {
    padding-left: 1.2em;
    list-style: decimal;
  }

  li {
    margin-bottom: 0.5em;
  }
`

const Facts = styled.ul`
  max-width: 34em;
  margin: 2em 1em 0;
  padding-left: 1.2em;
  line-height: 1.5;
  color: ${lighten(0.55, colors.background)};

  li {
    margin-bottom: 0.5em;
  }

  strong {
    color: ${colors.foreground};
    font-weight: 500;
  }

  a {
    color: ${colors.primary};
  }
`

const SITE_URL = 'https://pavith.runs-on.dev/'
const TITLE = 'Free LaTeX CV & Resume Builder, No Sign-Up - CVset'
const DESCRIPTION = `Free LaTeX CV and resume builder with ${TEMPLATE_IDS.length} templates. Fill in a form, download a PDF or the LaTeX source. No sign-up; your draft stays in your browser.`

const AUTHOR_ID = `${SITE_URL}#author`

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      url: SITE_URL,
      name: 'CVset',
      inLanguage: 'en',
      publisher: { '@id': AUTHOR_ID }
    },
    {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      name: 'Pavith Vickneswararajah',
      sameAs: ['https://github.com/PavithV']
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}#app`,
      name: 'CVset',
      url: SITE_URL,
      description: DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      image: `${SITE_URL}og.png`,
      author: { '@id': AUTHOR_ID },
      isBasedOn: 'https://github.com/saadq/resumake.io',
      license: 'https://opensource.org/licenses/MIT',
      sameAs: ['https://github.com/PavithV/cvset'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    }
  ]
}

const HiddenInput = styled.input`
  display: none;
`

export default function Home() {
  const router = useRouter()
  const [hasSession, setHasSession] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHasSession(!!localStorage.getItem('jsonResume'))
    }
  }, [])

  const startNewSession = () => {
    // The draft exists only in localStorage, so deleting it cannot be undone
    if (
      hasSession &&
      !confirm(
        'Start a new resume? This deletes the one saved in this browser.'
      )
    ) {
      return
    }
    localStorage.removeItem('jsonResume')
    router.push('/generator')
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Lets the same file be picked again after fixing it
    e.target.value = ''
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.addEventListener('load', () => {
      const jsonResume = parseResume(reader.result as string)
      if (!jsonResume) {
        alert('This file is not a valid JSON resume.')
        return
      }
      localStorage.setItem('jsonResume', JSON.stringify(jsonResume))
      router.push('/generator')
    })
    reader.readAsText(file)
  }

  return (
    <Wrapper>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="CVset" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={`${SITE_URL}og.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <Main>
        <Logo marginBottom="0.5em" />
        <Title>LaTeX CV and resume builder</Title>
        <Intro>
          Fill in a form, pick a LaTeX template and download your CV or resume
          as a typeset PDF. Your draft is saved in your browser; import or
          export it as JSON Resume.
        </Intro>
        <PrimaryButton onClick={startNewSession}>Make New Resume</PrimaryButton>
        {hasSession && (
          <Link href="/generator" style={{ textDecoration: 'none' }}>
            <Button>Continue Session</Button>
          </Link>
        )}
        <Button as="label" htmlFor="import-json">
          Import JSON
        </Button>
        <HiddenInput
          id="import-json"
          type="file"
          accept="application/json"
          onChange={handleFileUpload}
        />
        <Facts>
          <li>
            <strong>Free, no sign-up.</strong> There are no accounts. Your draft
            is saved in this browser only.
          </li>
          <li>
            <strong>{TEMPLATE_IDS.length} LaTeX templates</strong>, including
            Awesome-CV, Deedy, moderncv and Jake Technical. Switch at any time
            without retyping.{' '}
            <Link href="/templates">See all LaTeX CV templates</Link>.
          </li>
          <li>
            <strong>Text-based PDF.</strong> LaTeX typesets the resume, so the
            PDF has real, selectable text, not an image.
          </li>
          <li>
            <strong>JSON Resume in and out.</strong> Import an existing
            resume.json or export yours. You can also download the LaTeX source.
          </li>
        </Facts>
        <Section>
          <h2>How it works</h2>
          <ol>
            <li>Pick one of the {TEMPLATE_IDS.length} LaTeX templates.</li>
            <li>
              Fill in your profile, education, work experience, skills, projects
              and awards. Change the order of the sections with the arrows in
              the sidebar.
            </li>
            <li>
              Click MAKE. Your resume is typeset with LaTeX and shown as a PDF
              next to the form, or under Preview on a phone.
            </li>
            <li>
              Download the PDF, the LaTeX source as a .zip file to edit it
              further, for example in Overleaf, or your data as a JSON Resume
              file.
            </li>
          </ol>
        </Section>
        <Section>
          <h2>Where your data goes</h2>
          <p>
            There are no accounts. Your draft is saved in this browser
            (localStorage) and nowhere else. When you click MAKE, your resume is
            sent as LaTeX source to a LaTeX compile server, which returns the
            PDF. Page views are counted with Vercel Analytics.
          </p>
        </Section>
      </Main>
      <Footer>
        <Copyright>
          © 2026 Pavith Vickneswararajah · based on{' '}
          <a href="https://github.com/saadq/resumake.io">resumake.io</a> by Saad
          Quadri
        </Copyright>
        <span>
          To build the PDF, your resume is sent to{' '}
          <a href={COMPILER_URL}>{COMPILER_URL.replace(/^https?:\/\//, '')}</a>.
        </span>
        <Link href="/templates">Templates</Link>
        <a href="https://github.com/PavithV/cvset">Source</a>
        <a href="https://github.com/PavithV/cvset/issues">Issues</a>
      </Footer>
    </Wrapper>
  )
}
