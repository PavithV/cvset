/**
 * Anchor and text for each template on /templates. Kept out of index.ts so that
 * the editor does not load it.
 */
export const TEMPLATE_DESCRIPTIONS: {
  [id: number]: { slug: string; text: string }
} = {
  1: {
    slug: 'small-caps',
    text: 'A single-column serif CV with your name and the section headings in small caps. A thin rule under each heading separates the sections.'
  },
  2: {
    slug: 'awesome-cv',
    text: 'Based on the Awesome-CV class by Claud D. Park (posquit0). One column in Source Sans Pro, a large Roboto name and icons next to your contact details.'
  },
  3: {
    slug: 'boxed-headings',
    text: 'Based on a resume by Scott Clark. Section headings sit in shaded, framed boxes, with your name on the left and contact details on the right.'
  },
  4: {
    slug: 'deedy',
    text: 'A single-column version of the Deedy resume by Debarghya Das, whose original has two columns. Set in Raleway with a large, light name and grey headings.'
  },
  5: {
    slug: 'res',
    text: 'Uses the res document class by Michael DeCorte from the late 1980s. Section titles stand in the left margin, next to the entries.'
  },
  6: {
    slug: 'centered-caps',
    text: 'Based on a minimal resume by Ratul Saha. The centered name and the small headings are in Montserrat capitals, the text is in Crimson.'
  },
  7: {
    slug: 'moderncv',
    text: 'The classic style of the moderncv class by Xavier Danaux. Dates run down a narrow left column and a short, thick bar marks each section.'
  },
  8: {
    slug: 'mcdowell-cv',
    text: 'Uses the McDowell CV class by Daniil Belyakov. Job title, employer and dates share one bold line, and your name is centered between your contact details.'
  },
  9: {
    slug: 'ruled-sections',
    text: 'Based on a CV by Frits Wenneker. Sans-serif, with a right-aligned name, thick rules under the headings and dates in black boxes.'
  },
  10: {
    slug: 'pro',
    text: 'A LaTeX adaptation of the JSON Resume theme Pro. One column in Source Serif with a centered name and light rules under the headings.'
  },
  11: {
    slug: 'harvard-classic',
    text: 'A LaTeX adaptation of the JSON Resume theme Harvard Classic. Set in Libre Baskerville with uppercase headings and a rule below the contact line.'
  },
  12: {
    slug: 'jake-technical',
    text: 'A LaTeX adaptation of the JSON Resume theme Jake Technical. One sans-serif column in Libre Franklin with bold, uppercase headings.'
  }
}
