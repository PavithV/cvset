import type { FormValues } from '../types'

export type SectionId = FormValues['sections'][number]

/**
 * Sections whose position in the PDF can be changed. The profile is the
 * masthead (name and contact details) and stays where it is.
 */
export const MOVABLE_SECTIONS: SectionId[] = [
  'education',
  'work',
  'skills',
  'projects',
  'awards'
]

function isMovable(section: string): section is SectionId {
  return (MOVABLE_SECTIONS as string[]).includes(section)
}

/**
 * The movable sections in the order they appear in the PDF. Sections left
 * out of `sections` are not rendered, so they are left out here as well.
 */
export function movableOrder(sections: readonly string[]): SectionId[] {
  return sections.filter(isMovable)
}

/**
 * Swaps a section with its movable neighbour above (-1) or below (+1).
 * Everything else, including the profile and unknown entries from imported
 * files, keeps its place.
 */
export function moveSection<T extends string>(
  sections: readonly T[],
  section: SectionId,
  offset: -1 | 1
): T[] {
  const order = movableOrder(sections)
  const from = order.indexOf(section)
  const to = from + offset

  if (from < 0 || to < 0 || to >= order.length) {
    return [...sections]
  }

  const moved = order[from]
  order[from] = order[to]
  order[to] = moved

  let next = 0
  return sections.map((entry) =>
    isMovable(entry) ? (order[next++] as string as T) : entry
  )
}
