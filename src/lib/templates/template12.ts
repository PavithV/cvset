import { singleColumnTemplate } from './singleColumn'

/**
 * Modelled on the JSON Resume theme "Jake Technical" (MIT, JSON Resume
 * contributors): Libre Franklin, compact spacing and uppercase section
 * headings with a strong rule.
 */
const template12 = singleColumnTemplate({
  margins: 'top=15mm,bottom=15mm,left=16mm,right=16mm',
  fonts: `\\setmainfont{LibreFranklin}[
  Path=fonts/,
  Extension=.ttf,
  UprightFont=*-Regular,
  BoldFont=*-Bold,
  ItalicFont=*-Italic,
  BoldItalicFont=*-Bold
]`,
  colors: { ink: '161A1D', muted: '41484E', rule: '41484E', heading: '161A1D' },
  body: [10.5, 14.7],
  name: {
    size: [27, 29.7],
    font: '\\bfseries\\addfontfeatures{LetterSpace=-2}'
  },
  contacts: { size: [9, 12], font: '', gap: '4mm', sep: '4mm' },
  headerGap: '6mm',
  section: {
    size: [12, 15.6],
    font: '\\bfseries\\addfontfeatures{LetterSpace=1.5}',
    uppercase: true,
    ruleWidth: '0.75pt',
    gapTitleRule: '1.5mm',
    gapRuleContent: '3mm',
    gap: '6mm'
  },
  entryGap: '4mm',
  date: { size: [9.25, 12], font: '' },
  context: {
    size: [10, 13.3],
    gap: '0.8mm',
    font: '\\itshape\\color{cvmuted}',
    org: '',
    meta: '',
    sep: '\\ \\textperiodcentered\\ '
  },
  textGap: '1.8mm',
  items: { gap: '2mm', itemsep: '0.8mm', indent: '5mm' },
  tags: { size: [9.75, 13.6], gap: '1.8mm', sep: '\\ \\textperiodcentered\\ ' },
  rows: {
    labelWidth: '33mm',
    labelGap: '2.6mm',
    gap: '2.6mm',
    sep: '\\ \\textperiodcentered\\ '
  }
})

export default template12
