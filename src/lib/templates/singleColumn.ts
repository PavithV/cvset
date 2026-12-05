import { stripIndent } from 'common-tags'
import { WHITESPACE } from './constants'
import renderSections from './sections'
import type { FormValues, Generator } from '../../types'

/**
 * Shared layout of the single-column templates modelled on the JSON Resume
 * themes Pro, Harvard Classic and Jake Technical: a centered masthead, section
 * headings with a rule, entries with the date on the right and an italic
 * context line, and skills as a label column next to their keywords.
 *
 * Each template only supplies its fonts, sizes, colors and spacing.
 */

type Size = [size: number, lead: number]

export interface SingleColumnStyle {
  /** geometry options besides the paper size */
  margins: string
  /** fontspec setup: \setmainfont plus any font families used below */
  fonts: string
  colors: { ink: string; muted: string; rule: string; heading: string }
  body: Size
  name: { size: Size; font: string }
  contacts: { size: Size; font: string; gap: string; sep: string }
  /** horizontal rule under the masthead, e.g. '0.75pt' */
  headerRule?: { width: string; gap: string }
  headerGap: string
  section: {
    size: Size
    font: string
    uppercase: boolean
    ruleWidth: string
    gapTitleRule: string
    gapRuleContent: string
    gap: string
  }
  entryGap: string
  date: { size: Size; font: string }
  context: {
    size: Size
    gap: string
    /** applied to the whole line */
    font: string
    /** applied to the organization part only */
    org: string
    /** applied to the metadata part only (location, score, link) */
    meta: string
    sep: string
  }
  textGap: string
  items: { gap: string; itemsep: string; indent: string }
  tags: { size: Size; gap: string; sep: string }
  rows: { labelWidth: string; labelGap: string; gap: string; sep: string }
}

const fontsize = ([size, lead]: Size) =>
  `\\fontsize{${size}pt}{${lead}pt}\\selectfont`

function preamble(s: SingleColumnStyle) {
  const upper = s.section.uppercase ? '\\MakeUppercase{#1}' : '#1'
  const headerRule = s.headerRule
    ? `\\vspace{${s.headerRule.gap}}{\\color{cvrule}\\hrule height ${s.headerRule.width}}`
    : ''

  return stripIndent`
    \\documentclass[10pt]{article}
    \\usepackage[a4paper,${s.margins}]{geometry}
    \\usepackage{fontspec}
    ${s.fonts}
    \\usepackage{xcolor}
    \\definecolor{cvink}{HTML}{${s.colors.ink}}
    \\definecolor{cvmuted}{HTML}{${s.colors.muted}}
    \\definecolor{cvrule}{HTML}{${s.colors.rule}}
    \\definecolor{cvheading}{HTML}{${s.colors.heading}}
    \\usepackage{enumitem}
    \\usepackage{needspace}
    \\usepackage[hidelinks]{hyperref}

    \\pagestyle{empty}
    \\setlength{\\parindent}{0pt}
    \\setlength{\\parskip}{0pt}
    \\raggedright
    \\AtBeginDocument{${fontsize(s.body)}\\color{cvink}}

    \\newenvironment{cvheader}{\\par\\centering}{\\par${headerRule}\\vspace{${
    s.headerGap
  }}}
    \\newcommand{\\cvname}[1]{{${s.name.font}${fontsize(s.name.size)}#1\\par}}
    \\newcommand{\\cvcontacts}[1]{\\vspace{${s.contacts.gap}}{${
    s.contacts.font
  }${fontsize(s.contacts.size)}\\color{cvmuted}#1\\par}}
    \\newcommand{\\cvcontactsep}{\\hspace{${s.contacts.sep}}\\allowbreak}

    \\newcommand{\\cvsection}[1]{\\par\\addvspace{${
      s.section.gap
    }}\\needspace{5\\baselineskip}%
      {${s.section.font}${fontsize(
    s.section.size
  )}\\color{cvheading}${upper}\\par}%
      \\nopagebreak\\vspace{${
        s.section.gapTitleRule
      }}{\\color{cvrule}\\hrule height ${s.section.ruleWidth}}%
      \\nopagebreak\\vspace{${s.section.gapRuleContent}}}

    \\newcommand{\\cventrysep}{\\par\\vspace{${s.entryGap}}}
    \\newcommand{\\cventryhead}[2]{\\par\\needspace{3\\baselineskip}%
      {\\bfseries #1}\\hfill{${s.date.font}${fontsize(
    s.date.size
  )}\\color{cvmuted}#2}\\par}
    \\newcommand{\\cvcontext}[1]{\\par\\nopagebreak\\vspace{${s.context.gap}}{${
    s.context.font
  }${fontsize(s.context.size)}#1\\par}}
    \\newcommand{\\cvorg}[1]{{${s.context.org}#1}}
    \\newcommand{\\cvmeta}[1]{{${s.context.meta}#1}}
    \\newcommand{\\cvcontextsep}{${s.context.sep}}
    \\newcommand{\\cvtext}[1]{\\par\\vspace{${s.textGap}}#1\\par}
    \\newenvironment{cvitems}{\\par\\vspace{${s.items.gap}}%
      \\begin{itemize}[leftmargin=${
        s.items.indent
      },label=\\textbullet,itemsep=${
    s.items.itemsep
  },topsep=0pt,parsep=0pt,partopsep=0pt]}%
      {\\end{itemize}}
    \\newcommand{\\cvtags}[1]{\\par\\vspace{${s.tags.gap}}{${fontsize(
    s.tags.size
  )}\\color{cvmuted}#1\\par}}
    \\newcommand{\\cvtagsep}{${s.tags.sep}}

    \\newlength{\\cvlabelwidth}
    \\newlength{\\cvlabelnatural}
    \\setlength{\\cvlabelwidth}{${s.rows.labelWidth}}
    % Widens the label column to the longest label, but not below its default
    \\newcommand{\\cvfitlabels}[1]{\\settowidth{\\cvlabelnatural}{\\bfseries #1}%
      \\ifdim\\cvlabelnatural>\\cvlabelwidth\\setlength{\\cvlabelwidth}{\\cvlabelnatural}\\fi}
    \\newcommand{\\cvrowsep}{\\par\\vspace{${s.rows.gap}}}
    \\newcommand{\\cvrow}[2]{\\par\\parbox[t]{\\cvlabelwidth}{\\raggedright\\bfseries\\leavevmode #1}%
      \\hspace{${s.rows.labelGap}}%
      \\parbox[t]{\\dimexpr\\linewidth-\\cvlabelwidth-${
        s.rows.labelGap
      }\\relax}{\\raggedright #2}\\par}
    \\newcommand{\\cvrowvaluesep}{${s.rows.sep}}
  `
}

function dateRange(startDate?: string, endDate?: string) {
  if (startDate && endDate) {
    return `${startDate} – ${endDate}`
  }
  if (startDate) {
    return `${startDate} – Present`
  }
  return endDate || ''
}

function link(url: string) {
  return `\\href{${url}}{${url}}`
}

interface Entry {
  title?: string
  date?: string
  org?: string
  meta?: (string | undefined)[]
  text?: string
  items?: string[]
  tags?: string[]
}

function renderEntry({
  title,
  date,
  org,
  meta = [],
  text,
  items,
  tags
}: Entry) {
  const lines = [`\\cventryhead{${title || ''}}{${date || ''}}`]

  const context = [
    org ? `\\cvorg{${org}}` : '',
    ...meta.filter(Boolean).map((part) => `\\cvmeta{${part}}`)
  ]
    .filter(Boolean)
    .join('\\cvcontextsep{}')
  if (context) {
    lines.push(`\\cvcontext{${context}}`)
  }

  if (text) {
    lines.push(`\\cvtext{${text}}`)
  }

  if (items?.length) {
    lines.push(
      '\\begin{cvitems}',
      ...items.map((item) => `  \\item{} ${item}`),
      '\\end{cvitems}'
    )
  }

  if (tags?.length) {
    lines.push(`\\cvtags{${tags.join('\\cvtagsep{}')}}`)
  }

  return lines.join('\n')
}

function renderSection(heading: string, entries: string[]) {
  return [`\\cvsection{${heading}}`, entries.join('\n\\cventrysep\n')].join(
    '\n'
  )
}

const generator: Omit<Generator, 'resumeHeader'> = {
  profileSection(basics) {
    if (!basics) {
      return ''
    }

    const { name, email, phone, location = {}, website } = basics
    const contacts = [location.address, email, phone, website && link(website)]
      .filter(Boolean)
      .map((contact) => `\\mbox{${contact}}`)

    return [
      '\\begin{cvheader}',
      `\\cvname{${name || ''}}`,
      contacts.length
        ? `\\cvcontacts{${contacts.join('\\cvcontactsep{}')}}`
        : '',
      '\\end{cvheader}'
    ]
      .filter(Boolean)
      .join('\n')
  },

  educationSection(education, heading) {
    if (!education?.length) {
      return ''
    }

    return renderSection(
      heading || 'Education',
      education.map((school) =>
        renderEntry({
          title: school.institution,
          date: dateRange(school.startDate, school.endDate),
          org: [school.studyType, school.area].filter(Boolean).join(', '),
          meta: [school.location, school.score && `GPA: ${school.score}`]
        })
      )
    )
  },

  workSection(work, heading) {
    if (!work?.length) {
      return ''
    }

    return renderSection(
      heading || 'Experience',
      work.map((job) =>
        renderEntry({
          title: job.position || job.name,
          date: dateRange(job.startDate, job.endDate),
          org: job.position ? job.name : '',
          meta: [job.location],
          items: job.highlights
        })
      )
    )
  },

  skillsSection(skills, heading) {
    if (!skills?.length) {
      return ''
    }

    const rows = skills.map(
      ({ name, keywords = [] }) =>
        `\\cvrow{${name || ''}}{${keywords.join('\\cvrowvaluesep{}')}}`
    )

    const longestName = skills
      .map((skill) => skill.name || '')
      .reduce((a, b) => (b.length > a.length ? b : a), '')

    return [
      `\\cvsection{${heading || 'Skills'}}`,
      `\\cvfitlabels{${longestName}}`,
      rows.join('\n\\cvrowsep\n')
    ].join('\n')
  },

  projectsSection(projects, heading) {
    if (!projects?.length) {
      return ''
    }

    return renderSection(
      heading || 'Projects',
      projects.map((project) =>
        renderEntry({
          title: project.name,
          date: dateRange(project.startDate, project.endDate),
          meta: [project.url && link(project.url)],
          text: project.description,
          items: project.highlights,
          tags: project.keywords
        })
      )
    )
  },

  awardsSection(awards, heading) {
    if (!awards?.length) {
      return ''
    }

    return renderSection(
      heading || 'Awards',
      awards.map((award) =>
        renderEntry({
          title: award.title,
          date: award.date,
          org: award.awarder,
          text: award.summary
        })
      )
    )
  }
}

/**
 * Builds a template function for the given style.
 */
export function singleColumnTemplate(style: SingleColumnStyle) {
  return function template(values: FormValues) {
    return stripIndent`
      ${preamble(style)}
      \\begin{document}
      ${renderSections(generator, values).filter(Boolean).join('\n\n')}
      ${WHITESPACE}
      \\end{document}
    `
  }
}
