'use client'

import { createContext, useContext } from 'react'
import type { Data, Path, Refs } from './model'

export type FormApi = {
  data: Data
  setValue: (path: Path, value: unknown) => void
  errors: Record<string, string>
  refs: Refs
  addRefs: (relationTo: string, docs: Data[]) => void
  readOnly: boolean
}

export const FormContext = createContext<FormApi | null>(null)

export function useForm() {
  const ctx = useContext(FormContext)
  if (!ctx) throw new Error('useForm must be used inside a Studio form')
  return ctx
}
