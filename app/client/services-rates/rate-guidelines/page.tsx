'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { DollarSign, Info, AlertTriangle, TrendingUp } from 'lucide-react'

const rates = [
  { level: 'L1 / Junior', role: 'Desktop Support, Field Technician', dayRate: '$150 - $280', experience: '0 - 2 years', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { level: 'L2 / Mid-Level', role: 'Systems Admin, Network Engineer', dayRate: '$280 - $450', experience: '2 - 5 years', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { level: 'L3 / Senior', role: 'Senior Engineer, Solutions Architect', dayRate: '$450 - $700', experience: '5 - 10 years', color: 'bg-amber-50 border-amber-200 text-amber-700' },
  { level: 'L4 / Expert', role: 'Principal Engineer, Consultant', dayRate: '$700 - $1,200', experience: '10+ years', color: 'bg-rose-50 border-rose-200 text-rose-700' },
]

const factors = [
  { title: 'Geography', description: 'Rates vary by country and city tier. Tier-1 cities in developed markets command higher rates.' },
  { title: 'Specialisation', description: 'Niche skills (cybersecurity, cloud architecture) carry premium rates due to limited supply.' },
  { title: 'Volume', description: 'Higher ticket or resource volumes may qualify for negotiated discounts.' },
  { title: 'Engagement Model', description: 'Long-term contracts and MSP models may offer more favourable per-day rates than dispatch.' },
  { title: 'Urgency', description: 'Same-day or next-business-day dispatch may incur urgency surcharges in certain locations.' },
  { title: 'Certifications', description: 'Specific vendor certifications (Cisco, Microsoft, AWS) may affect pricing tier placement.' },
]

export default function RateGuidelinesPage() {
  return (
    <SubpageLayout
      title="Standard Rate Guidelines"
      description="Indicative day-rate ranges by seniority level. All rates are in USD equivalent."
      icon={DollarSign}
      parentHref="/client/services-rates"
      parentLabel="Services & Rates"
    >
      {/* Rate table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Day Rate Tiers</h3>
          <p className="text-xs text-gray-400 mt-0.5">Standard rates before geographic and model adjustments</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Level</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Typical Roles</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Experience</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Day Rate (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rates.map((rate, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold border ${rate.color}`}>
                      {rate.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{rate.role}</td>
                  <td className="px-6 py-4 text-gray-500">{rate.experience}</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">{rate.dayRate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Factors affecting rates */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <TrendingUp size={16} className="text-teal-600" />
          <h3 className="text-sm font-bold text-gray-900">Factors Affecting Rates</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-gray-100">
          {factors.map((f, i) => (
            <div key={i} className="bg-white p-5">
              <h4 className="text-sm font-semibold text-gray-900 mb-1">{f.title}</h4>
              <p className="text-xs text-gray-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-900">Rate Disclaimer</p>
          <p className="text-xs text-amber-700 mt-1 leading-relaxed">
            These are indicative guideline rates and do not constitute a binding quotation. Actual rates are determined by scope, volume, geography, required certifications, and chosen engagement model. Contact your DeskNet coordinator for a formal quote.
          </p>
        </div>
      </div>
    </SubpageLayout>
  )
}
