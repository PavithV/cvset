import assert from 'node:assert/strict'
import { test } from 'node:test'
import { movableOrder, moveSection } from './sectionOrder'
import getTemplateData, { TEMPLATE_IDS } from './templates'
import { DEFAULT_SECTIONS } from './sanitize'
import { FormValues } from '../types'

test('moveSection swaps with the neighbour above or below', () => {
  assert.deepEqual(moveSection(DEFAULT_SECTIONS, 'work', -1), [
    'profile',
    'work',
    'education',
    'skills',
    'projects',
    'awards'
  ])
  assert.deepEqual(moveSection(DEFAULT_SECTIONS, 'work', 1), [
    'profile',
    'education',
    'skills',
    'work',
    'projects',
    'awards'
  ])
})

test('moveSection does nothing at the ends or for missing sections', () => {
  assert.deepEqual(
    moveSection(DEFAULT_SECTIONS, 'education', -1),
    DEFAULT_SECTIONS
  )
  assert.deepEqual(moveSection(DEFAULT_SECTIONS, 'awards', 1), DEFAULT_SECTIONS)
  const withoutAwards = DEFAULT_SECTIONS.filter((s) => s !== 'awards')
  assert.deepEqual(moveSection(withoutAwards, 'awards', -1), withoutAwards)
})

test('moveSection keeps the profile and unknown entries in place', () => {
  // as exported by older versions of the editor
  const sections = ['templates', 'profile', 'education', 'work', 'awards']
  assert.deepEqual(moveSection(sections, 'education', 1), [
    'templates',
    'profile',
    'work',
    'education',
    'awards'
  ])
  assert.deepEqual(movableOrder(sections), ['education', 'work', 'awards'])
})

test('moveSection does not change its input', () => {
  const sections = [...DEFAULT_SECTIONS]
  moveSection(sections, 'work', -1)
  assert.deepEqual(sections, DEFAULT_SECTIONS)
})

for (const id of TEMPLATE_IDS) {
  test(`template ${id} renders the sections in the chosen order`, () => {
    const resume = {
      basics: { name: 'Ada Lovelace' },
      education: [{ institution: 'SchoolMarker' }],
      work: [{ name: 'JobMarker', highlights: ['Did things'] }],
      skills: [{ name: 'SkillMarker', keywords: ['x'] }],
      headings: {},
      sections: DEFAULT_SECTIONS,
      selectedTemplate: id
    } as FormValues
    const position = (doc: string) =>
      ['SchoolMarker', 'JobMarker', 'SkillMarker'].map((m) => doc.indexOf(m))

    const [school, job, skill] = position(getTemplateData(resume).texDoc)
    assert.ok(school < job && job < skill)

    const reordered = moveSection(
      moveSection(DEFAULT_SECTIONS, 'skills', -1),
      'skills',
      -1
    )
    const [school2, job2, skill2] = position(
      getTemplateData({ ...resume, sections: reordered }).texDoc
    )
    assert.ok(skill2 < school2 && school2 < job2)
  })
}
