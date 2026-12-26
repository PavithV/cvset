import assert from 'node:assert/strict'
import { test } from 'node:test'
import getTemplateData, { TEMPLATE_IDS, TEMPLATE_NAMES } from '.'
import { TEMPLATE_DESCRIPTIONS } from './descriptions'
import { DEFAULT_SECTIONS, normalizeResume } from '../sanitize'
import { FormValues } from '../../types'

const special = 'R&D 100% $5 #1 a_b {x} ~ ^ \\'
const escaped =
  'R\\&D 100\\% \\$5 \\#1 a\\_b \\{x\\} \\textasciitilde{} \\textasciicircum{} \\textbackslash{}'

const resume: FormValues = {
  basics: {
    name: special,
    email: special,
    phone: special,
    website: special,
    location: { address: special }
  },
  education: [
    {
      institution: special,
      location: special,
      studyType: special,
      area: special,
      score: special,
      startDate: special,
      endDate: special
    }
  ],
  work: [
    {
      name: special,
      position: special,
      location: special,
      startDate: special,
      endDate: special,
      highlights: [special]
    }
  ],
  skills: [{ name: special, keywords: [special] }],
  projects: [
    { name: special, description: special, url: special, keywords: [special] }
  ],
  awards: [
    { title: special, summary: special, date: special, awarder: special }
  ],
  headings: { work: special },
  sections: DEFAULT_SECTIONS,
  selectedTemplate: 1
}

for (const id of TEMPLATE_IDS) {
  test(`template ${id} escapes user text`, () => {
    const { texDoc } = getTemplateData({ ...resume, selectedTemplate: id })
    assert.ok(texDoc.includes(escaped))
    assert.ok(!texDoc.includes(special))
    // Uppercasing in JS would turn \textbackslash into an unknown \TEXTBACKSLASH
    assert.doesNotMatch(texDoc, /\\TEXT/)
  })

  test(`template ${id} renders a plain JSON Resume`, () => {
    // Like a file from jsonresume.org: no sections or headings, legacy `company`
    const plain = {
      basics: {
        name: 'Ada Lovelace',
        url: 'ada.example.org',
        location: { city: 'London', region: 'England' }
      },
      work: [{ company: 'Analytical Engines' }],
      selectedTemplate: id
    } as unknown as FormValues
    const { texDoc } = getTemplateData(plain)
    assert.ok(texDoc.includes('Analytical Engines'))
    assert.ok(texDoc.includes('ada.example.org'))
    assert.ok(texDoc.includes('London, England'))
    // \b skips LaTeX's own \@ifundefined
    assert.doesNotMatch(texDoc, /\bundefined\b/)
  })

  test(`template ${id} skips blank entries and empty sections`, () => {
    const school = { institution: 'Hochschule Karlsruhe' }
    const base = {
      basics: { name: 'Ada Lovelace' },
      education: [school],
      headings: { work: 'WorkHeading' },
      sections: DEFAULT_SECTIONS,
      selectedTemplate: id
    } as FormValues
    const withBlanks = {
      ...base,
      education: [school, { institution: '', location: '', endDate: '' }],
      work: [{ name: '', location: '', highlights: [] }]
    } as FormValues
    const { texDoc } = getTemplateData(withBlanks)
    assert.equal(texDoc, getTemplateData(base).texDoc)
    assert.ok(!texDoc.includes('WorkHeading'))
  })

  test(`template ${id} writes no empty lists for entries without bullets`, () => {
    const { texDoc } = getTemplateData({
      basics: { name: 'Ada Lovelace' },
      work: [{ name: 'Analytical Engines', position: 'Dev', highlights: [] }],
      projects: [{ name: 'Notes', keywords: [] }],
      skills: [{ name: 'Maths', keywords: [' '] }],
      awards: [{ title: 'Prize' }],
      sections: DEFAULT_SECTIONS,
      selectedTemplate: id
    } as FormValues)
    const body = texDoc.slice(texDoc.indexOf('\\begin{document}'))
    // An empty list is a LaTeX error ("missing \item")
    assert.doesNotMatch(body, /\\begin\{(\w+)\}[\s%]*\\end\{\1\}/)
    // moderncv prints "Notes, ." for an empty \textit{} argument
    assert.doesNotMatch(body, /\{\\textit\{\}\}/)
    assert.ok(body.includes('Analytical Engines'))
    assert.ok(body.includes('Notes'))
  })
}

test('JSON Resume url and city move into website and address once', () => {
  const imported = normalizeResume({
    basics: {
      url: 'ada.example.org',
      location: { city: 'London', countryCode: 'GB' }
    }
  })
  assert.deepEqual(imported.basics, {
    website: 'ada.example.org',
    location: { countryCode: 'GB', address: 'London' }
  })

  // A field the user clears in the form must stay empty
  const cleared = {
    basics: {
      website: '',
      location: { ...imported.basics?.location, address: '' }
    }
  }
  assert.deepEqual(normalizeResume(cleared).basics, cleared.basics)
})

test('existing website and address win over url and city', () => {
  const basics = {
    website: 'ada.dev',
    url: 'ada.example.org',
    location: { address: 'Karlsruhe', city: 'London' }
  }
  assert.deepEqual(normalizeResume({ basics }).basics, basics)
})

test('resumes without basics or location stay as they are', () => {
  assert.equal(normalizeResume({}).basics, undefined)
  const basics = { name: 'Ada', location: { countryCode: 'GB' } }
  assert.deepEqual(normalizeResume({ basics }).basics, basics)
})

test('every template has a display name', () => {
  for (const id of TEMPLATE_IDS) {
    assert.ok(TEMPLATE_NAMES[id], `template ${id} has no name`)
  }
})

test('every template has a description and a unique anchor', () => {
  const slugs = TEMPLATE_IDS.map((id) => {
    const description = TEMPLATE_DESCRIPTIONS[id]
    assert.ok(description?.text, `template ${id} has no description`)
    assert.match(description.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    return description.slug
  })
  assert.equal(new Set(slugs).size, slugs.length)
})
