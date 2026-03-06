'use client'

import React from "react"
import { createContext, useContext, useEffect, useState, useTransition } from 'react'
import { translations } from './translations'
import { portalTranslations } from './portal-translations'

export type LanguageCode = 'en' | 'ru' | 'uz'

interface LanguageContextType {
  language: LanguageCode
  setLanguage: (lang: LanguageCode) => void
  t: (key: string, params?: Record<string, string | number>) => string
  isPending?: boolean
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en')
  const [isPending, startTransition] = useTransition()

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('site-language') as LanguageCode | null
    if (savedLanguage && ['en', 'ru', 'uz'].includes(savedLanguage)) {
      setLanguageState(savedLanguage)
      document.documentElement.lang = savedLanguage
    } else {
      setLanguageState('en')
      document.documentElement.lang = 'en'
    }
  }, [])

  const setLanguage = (lang: LanguageCode) => {
    // Update state immediately for instant visual feedback - no transitions
    setLanguageState(lang)
    
    // Update DOM synchronously
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
    
    // Save to localStorage
    localStorage.setItem('site-language', lang)
  }

  // Helper function to get nested translation values
  // Prioritize portalTranslations for client/portal keys, then main translations
  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.')
    const firstKey = keys[0]
    
    // For client portal keys, check portalTranslations first
    if (firstKey === 'client' || firstKey === 'common') {
      let value: any = portalTranslations[language] || portalTranslations['en']
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k]
        } else {
          value = undefined
          break
        }
      }
      
      if (value !== undefined && typeof value === 'string') {
        let result = value
        // Replace parameters if provided
        if (params) {
          for (const [paramKey, paramValue] of Object.entries(params)) {
            result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
          }
        }
        return result
      }
    }
    
    // Try main translations
    let value: any = translations[language] || translations['en']
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        value = undefined
        break
      }
    }
    
    // If found in main translations, use it
    if (value !== undefined && typeof value === 'string') {
      let result = value
      // Replace parameters if provided
      if (params) {
        for (const [paramKey, paramValue] of Object.entries(params)) {
          result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
        }
      }
      return result
    }

    // Final fall back to portalTranslations if not checked yet
    if (firstKey !== 'client' && firstKey !== 'common') {
      value = portalTranslations[language] || portalTranslations['en']
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k]
        } else {
          value = undefined
          break
        }
      }

      if (value !== undefined && typeof value === 'string') {
        let result = value
        // Replace parameters if provided
        if (params) {
          for (const [paramKey, paramValue] of Object.entries(params)) {
            result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
          }
        }
        return result
      }
    }
    
    return key
  }

  // Provide a default context value even if not mounted
  const contextValue = {
    language,
    setLanguage,
    t,
    isPending,
  }

  // Don't wait for mounted - render immediately to avoid hydration mismatch
  // SSR will use default language 'en', client will update if different language is stored
  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  
  // Provide a safe default context if not wrapped by provider
  if (!context) {
    const t = (key: string, params?: Record<string, string | number>): string => {
      const keys = key.split('.')
      const firstKey = keys[0]
      
      // For client portal keys, check portalTranslations first
      if (firstKey === 'client' || firstKey === 'common') {
        let value: any = portalTranslations['en']
        for (const k of keys) {
          if (value && typeof value === 'object' && k in value) {
            value = value[k]
          } else {
            value = undefined
            break
          }
        }
        
        if (value !== undefined && typeof value === 'string') {
          let result = value
          if (params) {
            for (const [paramKey, paramValue] of Object.entries(params)) {
              result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
            }
          }
          return result
        }
      }
      
      // Try main translations
      let value: any = translations['en']
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k]
        } else {
          value = undefined
          break
        }
      }
      
      if (value !== undefined && typeof value === 'string') {
        let result = value
        if (params) {
          for (const [paramKey, paramValue] of Object.entries(params)) {
            result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
          }
        }
        return result
      }
      
      // Final fallback to portalTranslations
      if (firstKey !== 'client' && firstKey !== 'common') {
        value = portalTranslations['en']
        for (const k of keys) {
          if (value && typeof value === 'object' && k in value) {
            value = value[k]
          } else {
            return key
          }
        }
        
        if (typeof value === 'string') {
          let result = value
          if (params) {
            for (const [paramKey, paramValue] of Object.entries(params)) {
              result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue))
            }
          }
          return result
        }
      }
      
      return key
    }
    
    return {
      language: 'en' as LanguageCode,
      setLanguage: () => {},
      t,
    }
  }
  
  return context
}
