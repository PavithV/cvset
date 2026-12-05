import Head from 'next/head'
import Link from 'next/link'
import styled from 'styled-components'
import { lighten } from 'polished'

import { Logo } from '../components/core/Logo'
import { PrimaryButton } from '../components/core/Button'
import { colors } from '../theme'
import { TEMPLATE_IDS } from '../lib/templates'

const SITE_URL = 'https://pavith.runs-on.dev/templates'
const DESCRIPTION =
  'Preview the LaTeX resume templates in CVset. Pick one, fill in your details and download your resume as a PDF.'

const Main = styled.main`
  max-width: 1100px;
  margin: 0 auto;
  padding: 2em 1em 4em;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  p {
    max-width: 34em;
    line-height: 1.5;
    color: ${lighten(0.55, colors.background)};
  }
`

const Grid = styled.ul`
  list-style: none;
  padding: 0;
  margin: 2em 0;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2em;

  img {
    width: 100%;
    height: auto;
    border-radius: 3px;
  }
`

export default function TemplatesPage() {
  return (
    <Main>
      <Head>
        <title>LaTeX Resume Templates - CVset</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="CVset" />
        <meta property="og:title" content="LaTeX Resume Templates - CVset" />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content="https://pavith.runs-on.dev/og.png" />
      </Head>
      <Link href="/" aria-label="CVset home">
        <Logo scale={0.7} />
      </Link>
      <h1>LaTeX resume templates</h1>
      <p>
        Every template is typeset with LaTeX and downloads as a PDF. You can
        switch templates at any time in the editor without retyping anything.
      </p>
      <Grid>
        {TEMPLATE_IDS.map((id, i) => (
          <li key={id}>
            <img
              src={`/templates/previews/${id}.png`}
              alt={`Preview of LaTeX resume template ${id}`}
              width={1700}
              height={2200}
              // first row is above the fold
              loading={i < 4 ? 'eager' : 'lazy'}
            />
            <div>Template {id}</div>
          </li>
        ))}
      </Grid>
      <Link href="/" style={{ textDecoration: 'none' }}>
        <PrimaryButton>Make a Resume</PrimaryButton>
      </Link>
    </Main>
  )
}
