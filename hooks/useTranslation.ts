'use client'

import { useLanguage } from '@/lib/language-context'

export function useTranslation() {
  const { t, language } = useLanguage()
  return { t, language }
}
