import { stripIndent, source } from 'common-tags'
import { WHITESPACE } from './constants'
import renderSections from './sections'
import type { FormValues, Generator } from '../../types'

const generator: Generator = {
  profileSection(basics) {
    if (!basics) {
      return ''
    }

    const { name, email, phone, location = {}, website } = basics

    let nameLine = ''

    if (name) {
      const names = name.split(' ')
      let nameStart = ''
      let nameEnd = ''

      if (names.length === 1) {
        nameStart = names[0]
      } else {
        nameStart = names[0]
        nameEnd = names.slice(1, names.length).join(' ')
      }

      nameLine = `\\headerfirstnamestyle{${nameStart}} \\headerlastnamestyle{${nameEnd}} \\\\`
    }

    const emailLine = email ? `{\\faEnvelope\\ ${email}}` : ''
    const phoneLine = phone ? `{\\faMobile\\ ${phone}}` : ''
    const addressLine = location.address
      ? `{\\faMapMarker\\ ${location.address}}`
      : ''
    const websiteLine = website
      ? `{\\faLink\\ \\href{${website}}{${website}}}`
      : ''
    const info = [emailLine, phoneLine, addressLine, websiteLine]
      .filter(Boolean)
      .join(' | ')

    return stripIndent`
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      %     Profile
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      \\begin{center}
      ${nameLine}
      \\vspace{2mm}
      ${info}
      \\end{center}
    `
  },

  educationSection(education, heading) {
    if (!education) {
      return ''
    }

    return source`
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      %     Education
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      \\cvsection{${heading || 'Education'}}
      \\begin{cventries}
      ${education.map((school) => {
        const {
          institution,
          location,
          area,
          studyType,
          score,
          startDate,
          endDate
        } = school

        let degreeLine

        if (studyType && area) {
          degreeLine = `${studyType} in ${area}`
        } else if (studyType || area) {
          degreeLine = studyType || area
        }

        let dateRange

        if (startDate && endDate) {
          dateRange = `${startDate} – ${endDate}`
        } else if (startDate) {
          dateRange = `${startDate} – Present`
        } else {
          dateRange = endDate
        }

        return stripIndent`
          \\cventry
            {${degreeLine || ''}}
            {${institution || ''}}
            {${location || ''}}
            {${dateRange || ''}}
            {${score ? `GPA: ${score}` : ''}}
        `
      })}
      \\end{cventries}

      \\vspace{-2mm}
    `
  },

  workSection(work, heading) {
    if (!work) {
      return ''
    }

    return source`
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      %     Experience
      %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
      \\cvsection{${heading || 'Experience'}}
      \\begin{cventries}
      ${work.map((job) => {
        const { name, position, location, startDate, endDate, highlights } = job

        let dateRange
        let dutyLines = ''

        if (startDate && endDate) {
          dateRange = `${startDate} – ${endDate}`
        } else if (startDate) {
          dateRange = `${startDate} – Present`
        } else {
          dateRange = endDate
        }

        if (highlights) {
          dutyLines = source`
            \\begin{cvitems}
              ${highlights.map((duty) => `\\item {${duty}}`)}
            \\end{cvitems}
            `
        }

        return stripIndent`
          \\cventry
            {${position || ''}}
            {${name || ''}}
            {${location || ''}}
            {${dateRange || ''}}
            {${dutyLines}}
        `
      })}
      \\end{cventries}
    `
  },

  skillsSection(skills, heading) {
    if (!skills) {
      return ''
    }

    return source`
      \\cvsection{${heading || 'Skills'}}
      \\vspace{1mm}
      {\\def\\arraystretch{1.15}
      \\begin{tabularx}{\\textwidth}{@{}l>{\\raggedright\\arraybackslash}X@{}}
      ${skills.map((skill) => {
        const { name, keywords = [] } = skill
        const nameLine = name ? `\\skilltypestyle{${name}:}` : ''
        // Without \\leavevmode, \\color in the style starts the cell on a new line
        const detailsLine = `\\leavevmode\\skillsetstyle{${keywords.join(
          ', '
        )}}`

        return `${nameLine} & ${detailsLine} \\\\`
      })}
      \\end{tabularx}}
    `
  },

  projectsSection(projects, heading) {
    if (!projects) {
      return ''
    }

    return source`
      \\cvsection{${heading || 'Projects'}}
      \\begin{cventries}
      ${projects.map((project) => {
        const { name, description, keywords = [], url } = project
        // A URL is too long for the narrow date column, so it goes below
        const urlLine = url ? `\\href{${url}}{${url}}` : ''

        return stripIndent`
          \\cventry
            {${description || ''}}
            {${name || ''}}
            {${keywords.join(', ') || ''}}
            {}
            {${urlLine}}

          ${url ? '' : '\\vspace{-5mm}'}
        `
      })}
      \\end{cventries}
    `
  },

  awardsSection(awards, heading) {
    if (!awards) {
      return ''
    }

    return source`
      \\cvsection{${heading || 'Awards'}}
      \\begin{cvhonors}
      ${awards.map((award) => {
        const { title, summary, date, awarder } = award

        return stripIndent`
          \\cvhonor
            {${title || ''}}
            {${summary || ''}}
            {${awarder || ''}}
            {${date || ''}}
        `
      })}
      \\end{cvhonors}
    `
  },

  resumeHeader() {
    return stripIndent`
    %!TEX TS-program = xelatex
    %!TEX encoding = UTF-8 Unicode
    % Awesome CV LaTeX Template
    %
    % This template has been downloaded from:
    % https://github.com/posquit0/Awesome-CV
    %
    % Author:
    % Claud D. Park <posquit0.bj@gmail.com>
    % http://www.posquit0.com
    %
    % Template license:
    % CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)
    %


    %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
    %     Configuration
    %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
    %%% Themes: Awesome-CV
    \\documentclass[]{awesome-cv}
    \\usepackage{textcomp}
    \\usepackage{tabularx}
    %%% Override a directory location for fonts(default: 'fonts/')
    \\fontdir[fonts/]

    %%% Configure a directory location for sections
    \\newcommand*{\\sectiondir}{resume/}

    %%% Override color
    % Awesome Colors: awesome-emerald, awesome-skyblue, awesome-red, awesome-pink, awesome-orange
    %                 awesome-nephritis, awesome-concrete, awesome-darknight
    %% Color for highlight
    % Define your custom color if you don't like awesome colors
    \\colorlet{awesome}{awesome-red}
    %\\definecolor{awesome}{HTML}{CA63A8}
    %% Colors for text
    %\\definecolor{darktext}{HTML}{414141}
    %\\definecolor{text}{HTML}{414141}
    %\\definecolor{graytext}{HTML}{414141}
    %\\definecolor{lighttext}{HTML}{414141}

    %%% Override a separator for social informations in header(default: ' | ')
    %\\headersocialsep[\\quad\\textbar\\quad]
  `
  }
}

function template2(values: FormValues) {
  return stripIndent`
    ${generator.resumeHeader()}
    \\begin{document}
    ${renderSections(generator, values).join('\n')}
    ${WHITESPACE}
    \\end{document}
  `
}

export default template2
