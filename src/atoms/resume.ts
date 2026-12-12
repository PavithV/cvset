import { atom } from 'jotai'

export const resumeAtom = atom({
  url: '',
  isLoading: false,
  // The build takes longer than usual, e.g. while the server wakes up
  isSlow: false,
  isError: false,
  errorMessage: ''
})

resumeAtom.debugLabel = 'resumeAtom'
