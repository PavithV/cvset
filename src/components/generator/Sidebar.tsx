import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useFormContext, useWatch } from 'react-hook-form'
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md'
import styled from 'styled-components'

import { colors } from '../../theme'
import { PrimaryButton } from '../core/Button'
import { DEFAULT_SECTIONS } from '../../lib/sanitize'
import {
  MOVABLE_SECTIONS,
  SectionId,
  movableOrder,
  moveSection
} from '../../lib/sectionOrder'
import { FormValues } from '../../types'

const Aside = styled.aside`
  grid-area: sidebar;
  border-right: 1px solid ${colors.borders};
  padding: 24px 36px;
`

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 24px;
  margin-bottom: 28px;
`

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`

const StyledLink = styled(Link)<{ $active: boolean }>`
  text-decoration: none;
  font-weight: 300;
  color: ${colors.foreground};

  ${(props) => props.$active && `color: ${colors.primary};`}
`

const MoveButtons = styled.div`
  display: flex;
  flex-shrink: 0;
`

const MoveButton = styled.button`
  display: flex;
  align-items: center;
  padding: 2px;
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

export function Sidebar() {
  const router = useRouter()
  const { section: currSection = 'basics' } = router.query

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
      >
        {label}
      </StyledLink>
    )
  }

  return (
    <Aside>
      <Nav>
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

      <PrimaryButton form="resume-form">MAKE</PrimaryButton>
    </Aside>
  )
}
