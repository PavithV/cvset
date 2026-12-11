import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useFormContext } from 'react-hook-form'
import { useAtom } from 'jotai'
import styled from 'styled-components'

import { TemplatesSection } from './sections/TemplatesSection'
import { ProfileSection } from './sections/ProfileSection'
import { EducationSection } from './sections/EducationSection'
import { WorkSection } from './sections/WorkSection'
import { SkillsSection } from './sections/SkillsSection'
import { AwardSection } from './sections/AwardsSection'
import { ProjectsSection } from './sections/projectsSection'
import { resumeAtom } from '../../../atoms/resume'
import { FormValues } from '../../../types'
import { media } from '../../../theme'

import latex from '../../../lib/latex'
import { DEFAULT_SECTIONS, parseResume } from '../../../lib/sanitize'
import getTemplateData from '../../../lib/templates'

async function generateResume(formData: FormValues): Promise<string> {
  const { texDoc, opts } = getTemplateData(formData)
  return latex(texDoc, opts)
}

const StyledForm = styled.form`
  grid-area: form;
  overflow: auto;

  ${media.mobile} {
    overflow: visible;
  }
`

export const initialFormValues: FormValues = {
  headings: {},
  sections: DEFAULT_SECTIONS,
  selectedTemplate: 1
}

export function Form() {
  const router = useRouter()
  const { section: currSection = 'basics' } = router.query

  const [, setResume] = useAtom(resumeAtom)
  // The form state is provided by the generator page, so the sidebar can
  // change the section order as well
  const formContext = useFormContext<FormValues>()

  // useFormContext returns a new object on every render, so depend on its
  // stable methods: depending on the object re-ran reset() on each render
  const { reset, watch } = formContext

  // TODO: move this to a custom react hook
  useEffect(() => {
    const lastSession = localStorage.getItem('jsonResume')
    const jsonResume = lastSession && parseResume(lastSession)
    if (jsonResume) {
      reset(jsonResume)
    }
    const subscription = watch((data) => {
      localStorage.setItem('jsonResume', JSON.stringify(data))
    })
    return () => subscription.unsubscribe()
  }, [reset, watch])

  const handleFormSubmit = useCallback(async () => {
    const formValues = formContext.getValues()
    setResume((r) => ({ ...r, isLoading: true, isError: false }))
    try {
      const url = await generateResume(formValues)
      setResume((r) => {
        if (r.url) {
          URL.revokeObjectURL(r.url)
        }
        return { url, isLoading: false, isError: false }
      })
    } catch (error) {
      console.error(error)
      setResume((r) => ({ ...r, isError: true, isLoading: false }))
    }
  }, [formContext, setResume])

  return (
    <StyledForm
      id="resume-form"
      onSubmit={formContext.handleSubmit(handleFormSubmit)}
    >
      {currSection === 'templates' && <TemplatesSection />}
      {currSection === 'basics' && <ProfileSection />}
      {currSection === 'education' && <EducationSection />}
      {currSection === 'work' && <WorkSection />}
      {currSection === 'skills' && <SkillsSection />}
      {currSection === 'awards' && <AwardSection />}
      {currSection === 'projects' && <ProjectsSection />}
    </StyledForm>
  )
}
