'use client'

import React, { useState, useContext } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Globe, MapPin, Info, Search } from 'lucide-react'
import { LanguageContext } from '@/lib/language-context'

const regions = [
  { region: 'Europe', countries: ['United Kingdom', 'Germany', 'France', 'Netherlands', 'Belgium', 'Ireland', 'Spain', 'Italy', 'Poland', 'Sweden', 'Denmark', 'Norway', 'Finland', 'Switzerland', 'Austria', 'Portugal', 'Czech Republic', 'Romania', 'Hungary', 'Greece'], count: 30 },
  { region: 'Middle East & Africa', countries: ['UAE', 'Saudi Arabia', 'South Africa', 'Nigeria', 'Kenya', 'Egypt', 'Qatar', 'Bahrain', 'Morocco', 'Ghana'], count: 18 },
  { region: 'Asia-Pacific', countries: ['India', 'Singapore', 'Australia', 'Japan', 'Hong Kong', 'Philippines', 'Malaysia', 'Thailand', 'Indonesia', 'New Zealand'], count: 22 },
  { region: 'Americas', countries: ['United States', 'Canada', 'Brazil', 'Mexico', 'Colombia', 'Argentina', 'Chile', 'Peru', 'Costa Rica', 'Panama'], count: 22 },
]

export default function CountryCoveragePage() {
  const [activeRegion, setActiveRegion] = useState(0)
  const [search, setSearch] = useState('')
  const { language } = useContext(LanguageContext) || { language: 'en' }

  const translations = {
    en: {
      title: 'Country Coverage',
      description: 'Engineers on the ground, ready to deploy within your required SLA window.',
      countriesCount: '{count}+ Countries',
      acrossRegions: 'across {count} global regions',
      searchPlaceholder: 'Search countries in {region}...',
      noMatches: 'No countries match your search.',
      activeIn: 'Active coverage in {count}+ countries',
    },
    ru: {
      title: 'Охват стран',
      description: 'Инженеры на местах, готовые развернуться в необходимое вам окно SLA.',
      countriesCount: '{count}+ Страны',
      acrossRegions: 'в {count} глобальных регионах',
      searchPlaceholder: 'Поиск стран в {region}...',
      noMatches: 'Нет стран, соответствующих вашему поиску.',
      activeIn: 'Активное покрытие в {count}+ странах',
    },
    uz: {
      title: 'Davlat qoplanishi',
      description: 'Joyida muhandislar, sizning zarur SLA oynasida joylashtirish uchun tayyor.',
      countriesCount: '{count}+ Davlatlar',
      acrossRegions: '{count} global mintaqalarda',
      searchPlaceholder: '{region} davlatlarini qidirish...',
      noMatches: 'Sizning qidiruvingizga mos davlatlar topilmadi.',
      activeIn: '{count}+ davlatlarda faol qoplama',
    },
  }

  const t = translations[language as keyof typeof translations] || translations.en
  const formatText = (text: string, count: number, region?: string) => {
    return text.replace('{count}', count.toString()).replace('{region}', region || '')
  }

  const filteredCountries = search
    ? regions[activeRegion].countries.filter(c => c.toLowerCase().includes(search.toLowerCase()))
    : regions[activeRegion].countries

  const totalCountries = regions.reduce((sum, r) => sum + r.count, 0)

  return (
    <SubpageLayout
      title={t.title}
      description={t.description}
      icon={Globe}
      parentHref="/client/services-rates"
      parentLabel="Services & Rates"
    >
      {/* Total coverage banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
            <MapPin size={20} className="text-teal-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">{formatText(t.countriesCount, totalCountries)}</p>
            <p className="text-xs text-gray-500">{formatText(t.acrossRegions, regions.length)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {regions.map((r, i) => (
            <div key={i} className="text-center px-3 py-1.5 bg-gray-50 rounded-lg">
              <p className="text-sm font-bold text-gray-900">{r.count}+</p>
              <p className="text-[10px] text-gray-400">{r.region.split(' ')[0]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Region tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {regions.map((r, i) => (
          <button
            key={i}
            onClick={() => { setActiveRegion(i); setSearch('') }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeRegion === i ? 'bg-teal-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-300 hover:text-teal-700'}`}
          >
            {r.region} ({r.count}+)
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={`Search countries in ${regions[activeRegion].region}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-100 transition-all"
        />
      </div>

      {/* Countries grid */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <MapPin size={16} className="text-teal-600" />
            {regions[activeRegion].region}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Active coverage in {regions[activeRegion].count}+ countries</p>
        </div>
        <div className="p-5">
          {filteredCountries.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {filteredCountries.map((country, i) => (
                <div key={i} className="flex items-center gap-2 px-3.5 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-700 hover:border-teal-200 hover:bg-teal-50 transition-all">
                  <Globe size={13} className="text-teal-500 flex-shrink-0" />
                  {country}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-6">No countries match your search.</p>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-5 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 leading-relaxed">
          Country availability may vary by service type and engagement model. Contact your DeskNet coordinator for specific availability in your required locations. Additional countries can often be enabled on request.
        </p>
      </div>
    </SubpageLayout>
  )
}
