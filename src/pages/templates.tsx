import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import styled from 'styled-components'
import { lighten } from 'polished'

import { Logo } from '../components/core/Logo'
import { PrimaryButton } from '../components/core/Button'
import { colors } from '../theme'
import { TEMPLATE_IDS, TEMPLATE_NAMES } from '../lib/templates'

const SITE_URL = 'https://pavith.runs-on.dev/templates'
const DESCRIPTION = `Preview ${TEMPLATE_IDS.length} free LaTeX resume templates, including Awesome-CV, Deedy and moderncv. Fill in your details in the browser and download a PDF. No sign-up.`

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
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Link href="/" aria-label="CVset home">
        <Logo scale={0.7} />
      </Link>
      <h1>LaTeX resume templates</h1>
      <p>
        Every template is typeset with LaTeX and downloads as a PDF. You can
        switch templates at any time in the editor without retyping anything.
      </p>
      <p>
        They include LaTeX versions of popular resumes such as Awesome-CV,
        Deedy, moderncv and McDowell CV, and of the JSON Resume themes Pro,
        Harvard Classic and Jake Technical.
      </p>
      <Grid>
        {TEMPLATE_IDS.map((id, i) => (
          <li key={id}>
            <Image
              src={`/templates/previews/${id}.png`}
              alt={`${TEMPLATE_NAMES[id]} LaTeX resume template preview`}
              width={1700}
              height={2200}
              sizes="(max-width: 520px) 100vw, 260px"
              // LCP element on mobile
              priority={i === 0}
            />
            <div>{TEMPLATE_NAMES[id]}</div>
          </li>
        ))}
      </Grid>
      <Link href="/" style={{ textDecoration: 'none' }}>
        <PrimaryButton>Make a Resume</PrimaryButton>
      </Link>
    </Main>
  )
}
