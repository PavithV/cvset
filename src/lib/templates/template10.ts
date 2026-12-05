import { singleColumnTemplate } from './singleColumn'

/**
 * Modelled on the JSON Resume theme "Pro" (MIT, JSON Resume contributors):
 * Source Serif 4, a centered masthead and fine section rules.
 */
const template10 = singleColumnTemplate({
  margins: 'top=16mm,bottom=16mm,left=18mm,right=18mm',
  fonts: `\\setmainfont{SourceSerif4}[
  Path=fonts/,
  Extension=.otf,
  UprightFont=*-Regular,
  BoldFont=*-Semibold,
  ItalicFont=*-It,
  BoldItalicFont=*-SemiboldIt,
  Numbers=Lining
]`,
  colors: { ink: '202020', muted: '4B4B4B', rule: 'B8B8B2', heading: '202020' },
  body: [11, 14.3],
  name: { size: [25, 27.5], font: '\\bfseries' },
  contacts: { size: [10.25, 12.8], font: '', gap: '2mm', sep: '1.2em' },
  headerGap: '5mm',
  section: {
    size: [12, 14.4],
    font: '\\bfseries',
    uppercase: false,
    ruleWidth: '0.5pt',
    gapTitleRule: '1mm',
    gapRuleContent: '2.5mm',
    gap: '6mm'
  },
  entryGap: '4mm',
  date: { size: [10.25, 12.8], font: '\\addfontfeatures{Numbers=Tabular}' },
  context: {
    size: [10.5, 13.1],
    gap: '0.5mm',
    font: '',
    org: '\\itshape',
    meta: '\\color{cvmuted}',
    sep: '{\\color{cvmuted}\\ \\textperiodcentered\\ }'
  },
  textGap: '1.5mm',
  items: { gap: '1.5mm', itemsep: '0.75mm', indent: '1.2em' },
  tags: { size: [10.25, 12.8], gap: '1.5mm', sep: ', ' },
  rows: { labelWidth: '34mm', labelGap: '3mm', gap: '1.5mm', sep: ', ' }
})

export default template10
