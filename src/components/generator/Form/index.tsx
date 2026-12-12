import { useCallback, useEffect, useRef } from 'react'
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

import latex, { CompileError } from '../../../lib/latex'
import { DEFAULT_SECTIONS, parseResume } from '../../../lib/sanitize'
import getTemplateData from '../../../lib/templates'

async function generateResume(formData: FormValues): Promise<string> {
  const { texDoc, opts } = getTemplateData(formData)
  return latex(texDoc, opts)
}

// Builds slower than this are most likely waiting for the server to wake up
const SLOW_BUILD_MS = 8000

function errorMessage(error: unknown) {
  const status = error instanceof CompileError ? error.status : 0
  if (status === 429) {
    return 'Too many builds. Please wait a minute and try again.'
  }
  if (status === 503) {
    return 'The PDF server is busy. Please try again shortly.'
  }
  if (status === 400) {
    return 'LaTeX could not build this resume. Please check for unusual characters and try again.'
  }
  return 'Could not build the PDF. Please try again.'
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

  // One build at a time: the server compiles one after the other anyway, and
  // a slower earlier build could otherwise replace the newer PDF
  const isBuilding = useRef(false)

  const handleFormSubmit = useCallback(async () => {
    if (isBuilding.current) {
      return
    }
    isBuilding.current = true
    const formValues = formContext.getValues()
    setResume((r) => ({
      ...r,
      isLoading: true,
      isSlow: false,
      isError: false,
      errorMessage: ''
    }))
    const slowTimer = setTimeout(
      () => setResume((r) => ({ ...r, isSlow: true })),
      SLOW_BUILD_MS
    )
    try {
      const url = await generateResume(formValues)
      setResume((r) => {
        if (r.url) {
          URL.revokeObjectURL(r.url)
        }
        return {
          url,
          isLoading: false,
          isSlow: false,
          isError: false,
          errorMessage: ''
        }
      })
    } catch (error) {
      console.error(error)
      setResume((r) => ({
        ...r,
        isLoading: false,
        isSlow: false,
        isError: true,
        errorMessage: errorMessage(error)
      }))
    } finally {
      clearTimeout(slowTimer)
      isBuilding.current = false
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
