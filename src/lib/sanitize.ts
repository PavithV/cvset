import { Basics, FormValues, Work } from '../types'

const LATEX_SPECIAL_CHARS: { [char: string]: string } = {
  '\\': '\\textbackslash{}',
  '&': '\\&',
  '%': '\\%',
  $: '\\$',
  '#': '\\#',
  _: '\\_',
  '{': '\\{',
  '}': '\\}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}'
}

function escapeLatex(text: string) {
  return text.replace(/[\\&%$#_{}~^]/g, (char) => LATEX_SPECIAL_CHARS[char])
}

function escapeValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return escapeLatex(value)
  }

  if (Array.isArray(value)) {
    return value.map(escapeValue)
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, escapeValue(item)])
    )
  }

  return value
}

export const DEFAULT_SECTIONS: FormValues['sections'] = [
  'profile',
  'education',
  'work',
  'skills',
  'projects',
  'awards'
]

/**
 * JSON Resume stores the website as `url` and the place as `location.city`
 * and `region`, but the form and templates read `website` and
 * `location.address`. The fields are moved, not copied, so that a value the
 * user later clears in the form is not filled in again.
 */
function normalizeBasics({ url, ...rest }: Basics): Basics {
  const basics: Basics = rest
  if (url && !basics.website) {
    basics.website = url
  } else if (url) {
    basics.url = url
  }

  if (basics.location && !basics.location.address) {
    const { city, region, ...place } = basics.location
    if (city || region) {
      const address = [city, region].filter(Boolean).join(', ')
      basics.location = { ...place, address }
    }
  }

  return basics
}

/**
 * Fills in the CVset-specific fields that plain JSON Resume files lack,
 * and migrates resumes created with older versions of resumake.io,
 * which stored the company of a work entry as `company` instead of
 * the JSON Resume standard `name`.
 */
export function normalizeResume<T extends Partial<FormValues>>(values: T): T {
  return {
    ...values,
    basics: values.basics && normalizeBasics(values.basics),
    headings: values.headings || {},
    sections: values.sections || DEFAULT_SECTIONS,
    work: values.work?.map(({ company, ...job }: Work) => ({
      ...job,
      name: job.name || company || ''
    }))
  }
}

/**
 * Parses a stored or uploaded resume.
 * Returns null if the text is not a JSON object.
 */
export function parseResume(text: string): FormValues | null {
  try {
    const value = JSON.parse(text)
    return value && typeof value === 'object' && !Array.isArray(value)
      ? normalizeResume(value)
      : null
  } catch {
    return null
  }
}

function hasContent(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasContent)
  }
  if (value && typeof value === 'object') {
    return Object.values(value).some(hasContent)
  }
  return Boolean(value)
}

// Templates skip a section only when its list is missing, not when it is empty
function nonBlank<T>(list?: T[]): T[] | undefined {
  const kept = list?.filter(hasContent)
  return kept?.length ? kept : undefined
}

function nonBlankText(list?: string[]): string[] | undefined {
  const kept = list?.filter(
    (text) => typeof text === 'string' && text.trim() !== ''
  )
  return kept?.length ? kept : undefined
}

// An empty highlights or keywords list would become an empty itemize, which
// is a LaTeX error ("missing \item"); templates skip the list when it is unset
function withoutBlankLists<
  T extends { highlights?: string[]; keywords?: string[] }
>(list?: T[]): T[] | undefined {
  return nonBlank(list)?.map((entry) => ({
    ...entry,
    ...('highlights' in entry && {
      highlights: nonBlankText(entry.highlights)
    }),
    ...('keywords' in entry && { keywords: nonBlankText(entry.keywords) })
  }))
}

/**
 * Escapes all user-provided text so that it can be safely
 * inserted into a LaTeX document, and drops entries the user left blank.
 */
export function sanitize(values: FormValues): FormValues {
  const { headings, sections, selectedTemplate, ...resume } =
    normalizeResume(values)

  return {
    ...(escapeValue({
      ...resume,
      education: nonBlank(resume.education),
      work: withoutBlankLists(resume.work),
      skills: withoutBlankLists(resume.skills),
      projects: withoutBlankLists(resume.projects),
      awards: nonBlank(resume.awards)
    }) as FormValues),
    headings: escapeValue(headings) as FormValues['headings'],
    sections,
    selectedTemplate
  }
}
