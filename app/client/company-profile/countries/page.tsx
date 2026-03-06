'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Globe, Pencil, Save, X, ChevronRight, Loader2,
  Plus, Check, Search, Trash2,
} from 'lucide-react'

const ALL_COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Angola', 'Argentina', 'Armenia', 'Australia', 'Austria',
  'Azerbaijan', 'Bahrain', 'Bangladesh', 'Belgium', 'Botswana', 'Brazil', 'Bulgaria',
  'Cambodia', 'Cameroon', 'Canada', 'Chile', 'China', 'Colombia', 'Costa Rica', 'Croatia',
  'Cyprus', 'Czech Republic', 'Denmark', 'Dominican Republic', 'Ecuador', 'Egypt',
  'Estonia', 'Ethiopia', 'Finland', 'France', 'Georgia', 'Germany', 'Ghana', 'Greece',
  'Guatemala', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iraq', 'Ireland',
  'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait',
  'Latvia', 'Lebanon', 'Lithuania', 'Luxembourg', 'Malaysia', 'Mali', 'Malta', 'Mauritius',
  'Mexico', 'Moldova', 'Mongolia', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia',
  'Nepal', 'Netherlands', 'New Zealand', 'Nigeria', 'Norway', 'Oman', 'Pakistan',
  'Panama', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania',
  'Russia', 'Rwanda', 'Saudi Arabia', 'Senegal', 'Serbia', 'Singapore', 'Slovakia',
  'Slovenia', 'South Africa', 'South Korea', 'Spain', 'Sri Lanka', 'Sudan', 'Sweden',
  'Switzerland', 'Taiwan', 'Tanzania', 'Thailand', 'Tunisia', 'Turkey', 'Uganda', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Venezuela', 'Vietnam', 'Zambia', 'Zimbabwe',
]

const REGIONS: Record<string, string[]> = {
  'Europe': ['Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czech Republic', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Serbia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Ukraine', 'United Kingdom'],
  'Middle East': ['Bahrain', 'Iraq', 'Israel', 'Jordan', 'Kuwait', 'Lebanon', 'Oman', 'Qatar', 'Saudi Arabia', 'United Arab Emirates'],
  'Africa': ['Algeria', 'Angola', 'Botswana', 'Cameroon', 'Egypt', 'Ethiopia', 'Ghana', 'Kenya', 'Mali', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Nigeria', 'Rwanda', 'Senegal', 'South Africa', 'Sudan', 'Tanzania', 'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe'],
  'Asia-Pacific': ['Afghanistan', 'Australia', 'Azerbaijan', 'Bangladesh', 'Cambodia', 'China', 'Georgia', 'Hong Kong', 'India', 'Indonesia', 'Japan', 'Kazakhstan', 'Malaysia', 'Mongolia', 'Myanmar', 'Nepal', 'New Zealand', 'Pakistan', 'Philippines', 'Singapore', 'South Korea', 'Sri Lanka', 'Taiwan', 'Thailand', 'Uzbekistan', 'Vietnam'],
  'Americas': ['Argentina', 'Brazil', 'Canada', 'Chile', 'Colombia', 'Costa Rica', 'Dominican Republic', 'Ecuador', 'Guatemala', 'Jamaica', 'Mexico', 'Panama', 'Paraguay', 'Peru', 'United States', 'Uruguay', 'Venezuela'],
}

export default function OperatingCountriesPage() {
  const [loading, setLoading] = useState(true)
  const [company, setCompany] = useState<any>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const router = useRouter()

  const fetchCompany = useCallback(async (clientId: string) => {
    try {
      const res = await fetch(`/api/client/profile?clientId=${clientId}`)
      const data = await res.json()
      if (data.success) {
        setCompany(data.company)
        try { setSelected(JSON.parse(data.company.operating_countries || '[]')) } catch { setSelected([]) }
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    fetchCompany(user.id).finally(() => setLoading(false))
  }, [router, fetchCompany])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: company.id, operating_countries: JSON.stringify(selected) }),
      })
      const data = await res.json()
      if (data.success) { setCompany(data.company); setEditing(false); setSuccess(true); setTimeout(() => setSuccess(false), 3000) }
    } catch { /* ignore */ } finally { setSaving(false) }
  }

  const toggle = (c: string) => setSelected((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c])
  const addRegion = (region: string) => { const cs = REGIONS[region]; setSelected((p) => [...new Set([...p, ...cs])]) }
  const filtered = ALL_COUNTRIES.filter((c) => c.toLowerCase().includes(search.toLowerCase()))

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">Company Profile</Link>
          <ChevronRight size={14} />
          <span className="text-gray-700 font-medium">Operating Countries</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center"><Globe size={20} className="text-indigo-600" /></div>
            <div><h1 className="text-2xl font-bold text-gray-900">Operating Countries</h1><p className="text-sm text-gray-500">Countries where your company requires IT engineering services</p></div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"><Pencil size={14} /> Edit</button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => { setEditing(false); try { setSelected(JSON.parse(company?.operating_countries || '[]')) } catch { setSelected([]) } }} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"><X size={14} /> Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50">{saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save</button>
            </div>
          )}
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700"><Check size={16} /> Operating countries updated successfully</div>
        )}

        {/* Selected Summary */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">Selected Countries ({selected.length})</h2>
            {editing && selected.length > 0 && (
              <button onClick={() => setSelected([])} className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"><Trash2 size={12} /> Clear all</button>
            )}
          </div>
          {selected.length === 0 ? (
            <p className="text-sm text-gray-400 italic">No operating countries selected yet</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {selected.sort().map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-lg text-xs font-medium border border-teal-100">
                  {c}
                  {editing && (
                    <button onClick={() => toggle(c)} className="text-teal-400 hover:text-teal-700"><X size={12} /></button>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Country Selector (editing mode) */}
        {editing && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            {/* Quick add by region */}
            <div className="mb-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Add by Region</h3>
              <div className="flex flex-wrap gap-2">
                {Object.keys(REGIONS).map((region) => (
                  <button key={region} onClick={() => addRegion(region)} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors flex items-center gap-1">
                    <Plus size={12} /> {region}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mb-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search countries..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-72 overflow-y-auto">
              {filtered.map((c) => {
                const isSelected = selected.includes(c)
                return (
                  <button key={c} onClick={() => toggle(c)} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${isSelected ? 'bg-teal-50 text-teal-700 font-medium border border-teal-200' : 'text-gray-600 hover:bg-gray-50 border border-transparent'}`}>
                    <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-teal-600' : 'border border-gray-300'}`}>
                      {isSelected && <Check size={10} className="text-white" />}
                    </span>
                    {c}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Region breakdown (view mode) */}
        {!editing && selected.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-sm font-bold text-gray-900 mb-4">By Region</h2>
            <div className="space-y-3">
              {Object.entries(REGIONS).map(([region, countries]) => {
                const inRegion = selected.filter((c) => countries.includes(c))
                if (inRegion.length === 0) return null
                return (
                  <div key={region} className="flex items-start gap-3">
                    <span className="text-xs font-semibold text-gray-400 w-28 pt-1 flex-shrink-0">{region}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {inRegion.sort().map((c) => (
                        <span key={c} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{c}</span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
