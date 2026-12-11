import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import styled from 'styled-components'
import { lighten } from 'polished'

import { Logo } from '../components/core/Logo'
import { PrimaryButton } from '../components/core/Button'
import { colors } from '../theme'
import { TEMPLATE_IDS, TEMPLATE_NAMES } from '../lib/templates'

const HOME_URL = 'https://pavith.runs-on.dev/'
const SITE_URL = `${HOME_URL}templates`
const TITLE = `${TEMPLATE_IDS.length} Free LaTeX Resume Templates - CVset`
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

const Title = styled.h1`
  margin: 0.5em 0;
  font-size: 1.4em;
  font-weight: 500;
`

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}#page`,
      url: SITE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: 'en',
      isPartOf: { '@id': `${HOME_URL}#website` },
      breadcrumb: { '@id': `${SITE_URL}#breadcrumb` },
      mainEntity: { '@id': `${SITE_URL}#list` }
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE_URL}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: HOME_URL },
        { '@type': 'ListItem', position: 2, name: 'Templates', item: SITE_URL }
      ]
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}#list`,
      name: 'CVset LaTeX resume templates',
      numberOfItems: TEMPLATE_IDS.length,
      itemListOrder: 'https://schema.org/ItemListUnordered',
      itemListElement: TEMPLATE_IDS.map((id, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${TEMPLATE_NAMES[id]} LaTeX resume template`,
        image: `${HOME_URL}templates/previews/${id}.png`
      }))
    }
  ]
}

// a link styled as the primary button (a <button> inside <a> is invalid)
function EditorLink({ children }: { children: string }) {
  return (
    <Link href="/generator" passHref legacyBehavior>
      <PrimaryButton as="a">{children}</PrimaryButton>
    </Link>
  )
}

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
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="CVset" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content="https://pavith.runs-on.dev/og.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>
      <Link href="/" aria-label="CVset home">
        <Logo scale={0.7} />
      </Link>
      <Title>LaTeX resume templates</Title>
      <p>
        Every template is typeset with LaTeX and downloads as a PDF. You can
        switch templates at any time in the editor without retyping anything.
      </p>
      <p>
        They include LaTeX versions of popular resumes such as Awesome-CV,
        Deedy, moderncv and McDowell CV, and of the JSON Resume themes Pro,
        Harvard Classic and Jake Technical.
      </p>
      <EditorLink>Open the Editor</EditorLink>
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
      <EditorLink>Make a Resume</EditorLink>
    </Main>
  )
}
