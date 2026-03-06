'use client'

import { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { type LanguageCode } from '@/lib/translations'

const LANGUAGES = [
  { code: 'en' as const, label: 'English', flag: '🇬🇧' },
  { code: 'ru' as const, label: 'Русский', flag: '🇷🇺' },
  { code: 'uz' as const, label: "O'zbekcha", flag: '🇺🇿' },
]

export default function LanguageSelectorSidebarNew() {
  const { language, setLanguage, t } = useLanguage()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
        {t('common.language')}
      </p>
      <div className="space-y-1">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => setLanguage(lang.code as LanguageCode)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              language === lang.code
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <span className="text-base">{lang.flag}</span>
            <span className="flex-1 text-left">{lang.label}</span>
            {language === lang.code && <Check size={16} className="text-primary" />}
          </button>
        ))}
      </div>
    </div>
  )
}
