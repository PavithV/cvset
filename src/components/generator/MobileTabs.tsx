import { useAtom } from 'jotai'
import styled from 'styled-components'

import { PrimaryButton } from '../core/Button'
import { colors, media } from '../../theme'
import { resumeAtom } from '../../atoms/resume'

export type EditorView = 'edit' | 'preview'

const Bar = styled.nav`
  display: none;

  ${media.mobile} {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: ${colors.background};
    border-bottom: 1px solid ${colors.borders};
  }
`

const Tab = styled.button`
  flex: 1;
  height: 44px;
  font: inherit;
  color: ${colors.foreground};
  background: transparent;
  border: 1px solid ${colors.borders};
  border-radius: 4px;
  cursor: pointer;

  &[aria-pressed='true'] {
    color: ${colors.primary};
    border-color: ${colors.primary};
  }
`

const MakeButton = styled(PrimaryButton)`
  flex: 1;
  width: auto;
  height: 44px;
  margin: 0;
`

interface Props {
  view: EditorView
  onChange: (view: EditorView) => void
}

/**
 * Switches between the form and the PDF on small screens. MAKE submits the
 * form (it stays mounted while hidden) and shows the preview.
 */
export function MobileTabs({ view, onChange }: Props) {
  const [{ isLoading }] = useAtom(resumeAtom)

  return (
    <Bar aria-label="Editor view">
      <Tab
        type="button"
        aria-pressed={view === 'edit'}
        onClick={() => onChange('edit')}
      >
        Edit
      </Tab>
      <Tab
        type="button"
        aria-pressed={view === 'preview'}
        onClick={() => onChange('preview')}
      >
        Preview
      </Tab>
      <MakeButton
        form="resume-form"
        aria-disabled={isLoading}
        onClick={() => onChange('preview')}
      >
        MAKE
      </MakeButton>
    </Bar>
  )
}
