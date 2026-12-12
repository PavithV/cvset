import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useFormContext, useWatch } from 'react-hook-form'
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdUnfoldMore
} from 'react-icons/md'
import { useAtom } from 'jotai'
import styled from 'styled-components'

import { colors, media } from '../../theme'
import { PrimaryButton } from '../core/Button'
import { DEFAULT_SECTIONS } from '../../lib/sanitize'
import {
  MOVABLE_SECTIONS,
  SectionId,
  movableOrder,
  moveSection
} from '../../lib/sectionOrder'
import { FormValues } from '../../types'
import { resumeAtom } from '../../atoms/resume'

const Aside = styled.aside`
  grid-area: sidebar;
  border-right: 1px solid ${colors.borders};
  padding: 24px 28px;

  ${media.mobile} {
    border-right: none;
    border-bottom: 1px solid ${colors.borders};
    padding: 8px 12px;
  }
`

/* On small screens the list folds away behind this button */
const SectionsToggle = styled.button`
  display: none;

  ${media.mobile} {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 44px;
    padding: 0 4px;
    font: inherit;
    color: ${colors.foreground};
    background: transparent;
    border: none;
    cursor: pointer;

    svg {
      font-size: 20px;
      color: #8a909c;
    }
  }
`

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 24px;
  margin-bottom: 28px;

  ${media.mobile} {
    gap: 0;
    margin: 4px 0 8px;

    &[data-open='false'] {
      display: none;
    }
  }
`

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  ${media.mobile} {
    min-height: 44px;
  }
`

const StyledLink = styled(Link)<{ $active: boolean }>`
  text-decoration: none;
  font-weight: 300;
  color: ${colors.foreground};

  ${(props) => props.$active && `color: ${colors.primary};`}

  ${media.mobile} {
    flex: 1;
    padding: 12px 4px;
  }
`

const MoveButtons = styled.div`
  display: flex;
  flex-shrink: 0;
`

const MoveButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  min-height: 24px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #8a909c;
  font-size: 18px;
  cursor: pointer;

  &:hover:not([aria-disabled='true']),
  &:focus-visible {
    color: ${colors.primary};
    background: ${colors.borders};
  }

  &:focus-visible {
    outline: 1px solid ${colors.primary};
  }

  /* aria-disabled instead of disabled, so the focus stays on the arrow when
     its section reaches the top or bottom */
  &[aria-disabled='true'] {
    opacity: 0.2;
    cursor: default;
  }

  ${media.mobile} {
    min-width: 44px;
    min-height: 44px;
    font-size: 22px;
  }
`

/* The tab bar has its own MAKE button on small screens */
const MakeButton = styled(PrimaryButton)`
  ${media.mobile} {
    display: none;
  }
`

const labels: Record<SectionId, string> = {
  profile: 'Profile',
  education: 'Education',
  work: 'Work Experience',
  skills: 'Skills',
  projects: 'Projects',
  awards: 'Awards'
}

type Direction = -1 | 1

function currentLabel(section: string) {
  if (section === 'templates') {
    return 'Templates'
  }
  if (section === 'basics') {
    return labels.profile
  }
  return labels[section as SectionId] || ''
}

export function Sidebar() {
  const router = useRouter()
  const { section: currSection = 'basics' } = router.query
  const [open, setOpen] = useState(false)
  const [{ isLoading }] = useAtom(resumeAtom)

  const { control, setValue } = useFormContext<FormValues>()
  const sections = useWatch({ control, name: 'sections' }) || DEFAULT_SECTIONS
  const order = movableOrder(sections)
  // Sections removed from `sections` (only possible by editing the JSON) are
  // not in the PDF, but can still be edited
  const notInPdf = MOVABLE_SECTIONS.filter((s) => !order.includes(s))

  // Keep the keyboard focus on the arrow that was pressed, as its row moves
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({})
  const lastPressed = useRef<string>()

  useEffect(() => {
    if (lastPressed.current) {
      buttons.current[lastPressed.current]?.focus()
      lastPressed.current = undefined
    }
  }, [sections])

  function move(section: SectionId, direction: Direction) {
    lastPressed.current = `${section}${direction}`
    setValue('sections', moveSection(sections, section, direction), {
      shouldDirty: true
    })
  }

  function link(section: string, label: string) {
    return (
      <StyledLink
        href={`/generator?section=${section}`}
        $active={section === currSection}
        onClick={() => setOpen(false)}
      >
        {label}
      </StyledLink>
    )
  }

  return (
    <Aside>
      <SectionsToggle
        type="button"
        aria-expanded={open}
        aria-controls="editor-sections"
        onClick={() => setOpen(!open)}
      >
        <span>Section: {currentLabel(String(currSection))}</span>
        <MdUnfoldMore />
      </SectionsToggle>
      <Nav id="editor-sections" data-open={open}>
        <Row>{link('templates', 'Templates')}</Row>
        <Row>{link('basics', labels.profile)}</Row>

        {order.map((section, i) => (
          <Row key={section}>
            {link(section, labels[section])}
            <MoveButtons>
              {([-1, 1] as const).map((direction) => {
                const atEnd =
                  direction === -1 ? i === 0 : i === order.length - 1
                return (
                  <MoveButton
                    key={direction}
                    type="button"
                    ref={(el) => {
                      buttons.current[`${section}${direction}`] = el
                    }}
                    aria-disabled={atEnd}
                    onClick={() => atEnd || move(section, direction)}
                    aria-label={`Move ${labels[section]} ${
                      direction === -1 ? 'up' : 'down'
                    } in the PDF`}
                    title={direction === -1 ? 'Move up' : 'Move down'}
                  >
                    {direction === -1 ? (
                      <MdKeyboardArrowUp />
                    ) : (
                      <MdKeyboardArrowDown />
                    )}
                  </MoveButton>
                )
              })}
            </MoveButtons>
          </Row>
        ))}

        {notInPdf.map((section) => (
          <Row key={section}>{link(section, labels[section])}</Row>
        ))}
      </Nav>

      <MakeButton form="resume-form" aria-disabled={isLoading}>
        MAKE
      </MakeButton>
    </Aside>
  )
}
