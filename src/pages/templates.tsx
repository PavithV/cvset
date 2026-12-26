import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import styled from 'styled-components'
import { lighten } from 'polished'

import { Logo } from '../components/core/Logo'
import { PrimaryButton } from '../components/core/Button'
import { colors } from '../theme'
import { TEMPLATE_IDS, TEMPLATE_NAMES } from '../lib/templates'
import { TEMPLATE_DESCRIPTIONS } from '../lib/templates/descriptions'

const HOME_URL = 'https://pavith.runs-on.dev/'
const SITE_URL = `${HOME_URL}templates`
const TITLE = `${TEMPLATE_IDS.length} Free LaTeX CV & Resume Templates (PDF + .tex) - CVset`
const DESCRIPTION = `${TEMPLATE_IDS.length} free LaTeX CV and resume templates, including Awesome-CV, Deedy and moderncv. Fill in a form, download the PDF or the .tex source. No sign-up.`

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
      name: 'CVset LaTeX CV and resume templates',
      numberOfItems: TEMPLATE_IDS.length,
      itemListOrder: 'https://schema.org/ItemListUnordered',
      itemListElement: TEMPLATE_IDS.map((id, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${TEMPLATE_NAMES[id]} LaTeX CV template`,
        url: `${SITE_URL}#${TEMPLATE_DESCRIPTIONS[id].slug}`,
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

  li {
    text-align: left;
    scroll-margin-top: 1em;
  }

  h2 {
    margin: 0.6em 0 0.3em;
    font-size: 1.1em;
    font-weight: 500;
  }

  p {
    margin: 0;
    font-size: 0.9em;
  }
`

const SubTitle = styled.h2`
  margin: 0;
  font-size: 1.2em;
  font-weight: 500;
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
      <Title>LaTeX CV and resume templates</Title>
      <p>
        Pick a LaTeX template for your CV (curriculum vitae) or resume, fill in
        a form and download the PDF. You can switch templates at any time in the
        editor without retyping anything.
      </p>
      <p>
        The {TEMPLATE_IDS.length} templates include LaTeX versions of popular
        CVs such as Awesome-CV, Deedy, moderncv and McDowell CV, and of the JSON
        Resume themes Pro, Harvard Classic and Jake Technical.
      </p>
      <EditorLink>Open the Editor</EditorLink>
      <Grid>
        {TEMPLATE_IDS.map((id, i) => (
          <li key={id} id={TEMPLATE_DESCRIPTIONS[id].slug}>
            <Image
              src={`/templates/previews/${id}.png`}
              alt={`${TEMPLATE_NAMES[id]} LaTeX CV template preview`}
              width={1700}
              height={2200}
              sizes="(max-width: 520px) 100vw, 260px"
              // LCP element on mobile
              priority={i === 0}
            />
            <h2>{TEMPLATE_NAMES[id]}</h2>
            <p>{TEMPLATE_DESCRIPTIONS[id].text}</p>
          </li>
        ))}
      </Grid>
      <SubTitle>Get the LaTeX source</SubTitle>
      <p>
        The editor also downloads your CV as a .zip file with the .tex file and
        the class files and fonts that the template needs. Use it to keep
        editing your CV by hand, for example in Overleaf.
      </p>
      <EditorLink>Make a CV</EditorLink>
    </Main>
  )
}
