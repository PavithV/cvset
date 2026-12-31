import { useAtom } from 'jotai'
import { useState, useCallback } from 'react'
import { pdfjs, Document, Page } from 'react-pdf'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import styled from 'styled-components'
import { MdFileDownload } from 'react-icons/md'
import { resumeAtom } from '../../atoms/resume'
import { colors, media } from '../../theme'

// Must be the same version and build as the pdfjs-dist alias in next.config.js.
// Next fails to resolve the ESM worker by package name, hence the relative path.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  '../../../node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

const Output = styled.output`
  grid-area: preview;
  background: ${(props) => props.theme.lightBlack};
  overflow-y: auto;

  ${media.mobile} {
    flex: 1;
    overflow: visible;
  }
`

const PdfContainer = styled.article`
  width: 100%;
  height: 100%;
`

const ResumeDocument = styled(Document)`
  width: 100%;
`

const ResumePage = styled(Page)`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5em 0 0;

  &:last-child {
    padding-bottom: 10rem;
  }

  canvas {
    max-width: 95% !important;
    height: auto !important;
  }
`

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 10px 16px;
  border-bottom: 1px solid ${colors.borders};
`

const ToolButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 35px;
  padding: 0 8px;
  font: inherit;
  font-size: 12px;
  text-decoration: none;
  color: #ddd;
  background: transparent;
  border: none;
  border-radius: 2px;
  cursor: pointer;

  svg {
    font-size: 20px;
  }

  ${media.mobile} {
    height: 44px;
    font-size: 14px;
  }

  &:hover {
    color: ${colors.primary};
  }

  &[aria-disabled='true'] {
    opacity: 0.4;
    pointer-events: none;
  }
`

const Status = styled.span`
  align-self: center;
  margin-left: auto;
  font-size: 12px;
  color: #ddd;
`

// Form values are persisted here on every change (see Form/index.tsx)
function getFormJson() {
  return localStorage.getItem('jsonResume') || '{}'
}

function download(blob: Blob, filename: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href))
}

function downloadJson() {
  download(
    new Blob([getFormJson()], { type: 'application/json' }),
    'resume.json'
  )
}

async function downloadSource() {
  try {
    const res = await fetch('/api/generate-source', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: getFormJson()
    })
    if (!res.ok) {
      throw new Error(await res.text())
    }
    download(await res.blob(), 'resume.zip')
  } catch (error) {
    console.error(error)
    alert('Could not create the LaTeX files. Please try again.')
  }
}

export function Preview() {
  const [resume] = useAtom(resumeAtom)
  const [pageCount, setPageCount] = useState(1)
  const [scale] = useState(document.body.clientWidth > 1440 ? 1.75 : 1)

  const handleDocumentLoadSuccess = useCallback((pdf: PDFDocumentProxy) => {
    setPageCount(pdf.numPages)
  }, [])

  return (
    <Output>
      <Toolbar>
        <ToolButton
          as="a"
          href={resume.url || undefined}
          download="resume.pdf"
          aria-disabled={!resume.url}
        >
          <MdFileDownload /> PDF
        </ToolButton>
        <ToolButton type="button" onClick={downloadSource}>
          <MdFileDownload /> LaTeX
        </ToolButton>
        <ToolButton type="button" onClick={downloadJson}>
          <MdFileDownload /> JSON
        </ToolButton>
        <Status role="status">
          {resume.isLoading &&
            (resume.isSlow
              ? 'Starting the PDF server, this can take up to a minute…'
              : 'Building PDF…')}
          {resume.isError && resume.errorMessage}
        </Status>
      </Toolbar>
      <PdfContainer>
        <ResumeDocument
          file={resume.url || '/blank.pdf'}
          onLoadSuccess={handleDocumentLoadSuccess}
          loading=""
        >
          {Array.from({ length: pageCount }, (_, i) => (
            <ResumePage
              key={i}
              pageNumber={i + 1}
              scale={scale}
              renderAnnotationLayer={false}
              renderTextLayer={false}
              loading=""
              // pageCount of the previous PDF may briefly exceed the new one
              error=""
            />
          ))}
        </ResumeDocument>
      </PdfContainer>
    </Output>
  )
}
