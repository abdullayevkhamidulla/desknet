'use client'

import { useCallback, useMemo } from 'react'
import { useLanguage } from '@/lib/language-context'
import { engineerPortalTranslations } from '@/lib/engineer-portal-translations'

export function useEngineerPortalTranslation() {
  const { language } = useLanguage()

  // Memoize the translation function to ensure it updates when language changes
  const t = useCallback((key: string, defaultValue?: string): string => {
    const keys = key.split('.')
    let value: any = engineerPortalTranslations[language as keyof typeof engineerPortalTranslations]

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return defaultValue || key
      }
    }

    return typeof value === 'string' ? value : (defaultValue || key)
  }, [language])

  return useMemo(() => ({ t, language }), [t, language])
}
