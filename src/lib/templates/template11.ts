import { singleColumnTemplate } from './singleColumn'

/**
 * Modelled on the JSON Resume theme "Harvard Classic" (MIT, JSON Resume
 * contributors): Libre Baskerville, uppercase section headings and a rule
 * under the masthead, with contacts and dates in a small sans serif.
 */
const template11 = singleColumnTemplate({
  margins: 'top=15mm,bottom=15mm,left=16mm,right=16mm',
  fonts: `\\setmainfont{LibreBaskerville}[
  Path=fonts/,
  Extension=.ttf,
  UprightFont=*-Regular,
  BoldFont=*-Bold,
  ItalicFont=*-Italic,
  BoldItalicFont=*-Bold
]
\\newfontfamily\\cvsans{texgyreheros-regular}[Path=fonts/, Extension=.otf]`,
  colors: { ink: '202020', muted: '484848', rule: '777777', heading: '202020' },
  body: [10.5, 14.7],
  name: {
    size: [27, 29.7],
    font: '\\bfseries\\addfontfeatures{LetterSpace=1}'
  },
  contacts: { size: [9, 12], font: '\\cvsans', gap: '4mm', sep: '4mm' },
  headerRule: { width: '0.75pt', gap: '6mm' },
  headerGap: '6mm',
  section: {
    size: [12, 15.6],
    font: '\\bfseries\\addfontfeatures{LetterSpace=2.5}',
    uppercase: true,
    ruleWidth: '0.75pt',
    gapTitleRule: '1.5mm',
    gapRuleContent: '3mm',
    gap: '6mm'
  },
  entryGap: '4mm',
  date: { size: [9.25, 12], font: '\\cvsans' },
  context: {
    size: [10.5, 14.7],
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
    labelWidth: '35.7mm',
    labelGap: '3.2mm',
    gap: '2.6mm',
    sep: '\\ \\textperiodcentered\\ '
  }
})

export default template11
