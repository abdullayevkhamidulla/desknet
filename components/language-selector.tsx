'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { X, Search, Plus, ChevronDown } from 'lucide-react'

// Comprehensive list of world languages
const ALL_LANGUAGES = [
  'Afrikaans', 'Albanian', 'Amharic', 'Arabic', 'Armenian', 'Azerbaijani',
  'Basque', 'Belarusian', 'Bengali', 'Bosnian', 'Bulgarian', 'Burmese',
  'Catalan', 'Cebuano', 'Chinese (Cantonese)', 'Chinese (Mandarin)', 'Croatian', 'Czech',
  'Danish', 'Dutch',
  'English', 'Estonian', 'Ethiopian',
  'Filipino', 'Finnish', 'French',
  'Galician', 'Georgian', 'German', 'Greek', 'Gujarati',
  'Haitian Creole', 'Hausa', 'Hebrew', 'Hindi', 'Hungarian',
  'Icelandic', 'Igbo', 'Indonesian', 'Irish', 'Italian',
  'Japanese', 'Javanese',
  'Kannada', 'Kazakh', 'Khmer', 'Korean', 'Kurdish', 'Kyrgyz',
  'Lao', 'Latvian', 'Lithuanian', 'Luxembourgish',
  'Macedonian', 'Malagasy', 'Malay', 'Malayalam', 'Maltese', 'Maori', 'Marathi', 'Mongolian',
  'Nepali', 'Norwegian',
  'Odia', 'Oromo',
  'Pashto', 'Persian', 'Polish', 'Portuguese', 'Punjabi',
  'Romanian', 'Russian',
  'Samoan', 'Scottish Gaelic', 'Serbian', 'Sesotho', 'Shona', 'Sindhi', 'Sinhala', 'Slovak', 'Slovenian', 'Somali', 'Spanish', 'Sundanese', 'Swahili', 'Swedish',
  'Tajik', 'Tamil', 'Tatar', 'Telugu', 'Thai', 'Tigrinya', 'Turkish', 'Turkmen',
  'Ukrainian', 'Urdu', 'Uyghur', 'Uzbek',
  'Vietnamese',
  'Welsh',
  'Xhosa',
  'Yiddish', 'Yoruba',
  'Zulu'
]

const PROFICIENCY_LEVELS = [
  { value: 'A1', label: 'A1 - Beginner', description: 'Basic phrases and expressions' },
  { value: 'A2', label: 'A2 - Elementary', description: 'Simple everyday situations' },
  { value: 'B1', label: 'B1 - Intermediate', description: 'Can deal with most situations' },
  { value: 'B2', label: 'B2 - Upper Intermediate', description: 'Fluent interaction with native speakers' },
  { value: 'C1', label: 'C1 - Advanced', description: 'Effective operational proficiency' },
  { value: 'C2', label: 'C2 - Proficient', description: 'Near-native mastery' },
  { value: 'Native', label: 'Native', description: 'Mother tongue' }
]

export interface LanguageEntry {
  language: string
  proficiency: string
}

interface LanguageSelectorProps {
  value: LanguageEntry[]
  onChange: (languages: LanguageEntry[]) => void
}

export function LanguageSelector({ value = [], onChange }: LanguageSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const filteredLanguages = useMemo(() => {
    const selected = value.map(v => v.language)
    return ALL_LANGUAGES.filter(lang => 
      !selected.includes(lang) && 
      lang.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [searchQuery, value])

  const addLanguage = (language: string) => {
    const newEntry: LanguageEntry = { language, proficiency: 'B1' }
    onChange([...value, newEntry])
    setSearchQuery('')
    setIsDropdownOpen(false)
    // Auto-open proficiency selector for the new language
    setEditingIndex(value.length)
  }

  const removeLanguage = (index: number) => {
    const updated = value.filter((_, i) => i !== index)
    onChange(updated)
    if (editingIndex === index) {
      setEditingIndex(null)
    }
  }

  const updateProficiency = (index: number, proficiency: string) => {
    const updated = value.map((entry, i) => 
      i === index ? { ...entry, proficiency } : entry
    )
    onChange(updated)
    setEditingIndex(null)
  }

  return (
    <div className="space-y-4">
      {/* Selected Languages */}
      {value.length > 0 && (
        <div className="space-y-3">
          {value.map((entry, index) => (
            <div 
              key={entry.language}
              className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg"
            >
              <div className="flex items-center gap-3 flex-1">
                <span className="font-medium text-slate-900">{entry.language}</span>
                <span className="text-slate-400">-</span>
                
                {editingIndex === index ? (
                  <div className="relative flex-1 max-w-xs">
                    <select
                      value={entry.proficiency}
                      onChange={(e) => updateProficiency(index, e.target.value)}
                      onBlur={() => setEditingIndex(null)}
                      autoFocus
                      className="w-full px-3 py-1.5 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-900"
                    >
                      {PROFICIENCY_LEVELS.map(level => (
                        <option key={level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingIndex(index)}
                    className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors text-slate-700"
                  >
                    {PROFICIENCY_LEVELS.find(l => l.value === entry.proficiency)?.label || entry.proficiency}
                    <ChevronDown className="h-3 w-3" />
                  </button>
                )}
              </div>
              
              <button
                type="button"
                onClick={() => removeLanguage(index)}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Language Search */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setIsDropdownOpen(true)
            }}
            onFocus={() => setIsDropdownOpen(true)}
            placeholder="Search and add a language..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-black placeholder:text-slate-400"
          />
        </div>

        {/* Dropdown */}
        {isDropdownOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredLanguages.length > 0 ? (
              filteredLanguages.slice(0, 10).map(language => (
                <button
                  key={language}
                  type="button"
                  onClick={() => addLanguage(language)}
                  className="w-full px-4 py-3 text-left hover:bg-blue-50 flex items-center justify-between group transition-colors text-slate-900"
                >
                  <span>{language}</span>
                  <Plus className="h-4 w-4 text-slate-400 group-hover:text-blue-600" />
                </button>
              ))
            ) : (
              <div className="px-4 py-3 text-slate-500 text-sm">
                {searchQuery ? 'No languages found' : 'Type to search languages'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Click outside to close */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setIsDropdownOpen(false)}
        />
      )}

      {/* Help text */}
      {value.length === 0 && (
        <p className="text-sm text-slate-500">
          Search for languages and select your proficiency level (A1-C2 or Native)
        </p>
      )}
    </div>
  )
}

export default LanguageSelector
