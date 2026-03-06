'use client'

import { useLanguage } from '@/lib/language-context'
import { Check, Globe } from 'lucide-react'

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'uz', label: "O'zbekcha", flag: '🇺🇿' },
] as const

export default function LanguageSelectorSidebar() {
  const { language, setLanguage } = useLanguage()

  const handleLanguageChange = (langCode: string) => {
    // Save to localStorage immediately before reload
    localStorage.setItem('site-language', langCode)
    setLanguage(langCode as any)
    // Use a small delay before reload to ensure state is updated
    setTimeout(() => {
      window.location.reload()
    }, 100)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <Globe size={12} className="text-gray-400" />
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Language</p>
      </div>
      <div className="space-y-1">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              language === lang.code
                ? 'bg-teal-100 text-teal-700 border border-teal-300'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <span className="text-base">{lang.flag}</span>
            <span className="flex-1 text-left">{lang.label}</span>
            {language === lang.code && <Check size={16} className="text-teal-700" />}
          </button>
        ))}
      </div>
    </div>
  )
}
