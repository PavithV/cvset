import { useId } from 'react'
import styled from 'styled-components'
import { Input, InputProps } from './Input'
import { colors } from '../../theme'

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 2rem;
  color: ${colors.white};

  &:last-of-type {
    margin-bottom: 0;
  }
`

const Label = styled.label`
  color: ${colors.white};
  margin-bottom: 0.5rem;
`

interface Props extends Omit<InputProps, 'formContext'> {
  label: string
}

export function LabeledInput({ label, id, ...inputProps }: Props) {
  // links the label to the field for screen readers and taps on the label
  const autoId = useId()
  const inputId = id || autoId

  return (
    <Container>
      <Label htmlFor={inputId}>{label}</Label>
      <Input id={inputId} {...inputProps} />
    </Container>
  )
}
