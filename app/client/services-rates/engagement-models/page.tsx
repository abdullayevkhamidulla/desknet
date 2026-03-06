'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Users, Zap, Layers, Building2, Check, Star } from 'lucide-react'

const models = [
  {
    title: 'Dispatch / Break-Fix', subtitle: 'Pay-per-incident', icon: Zap, featured: false,
    description: 'On-demand engineers dispatched for individual tickets or incidents. Ideal for ad-hoc support needs with no long-term commitment.',
    highlights: ['No minimum commitment', 'SLA-driven response times', 'Per-ticket pricing', 'Nationwide / global coverage'],
    bestFor: 'Ad-hoc support, one-off incidents, seasonal peaks',
    commitment: 'None',
  },
  {
    title: 'Contract / Staff Augmentation', subtitle: 'Flexible resourcing', icon: Users, featured: true,
    description: 'Dedicated engineers placed on short or long-term contracts, fully managed by DeskNet. Scale your team up or down as needed.',
    highlights: ['3-month minimum term', 'Dedicated resources', 'Managed by DeskNet', 'Replacement guarantee included'],
    bestFor: 'Ongoing projects, team augmentation, long-term support',
    commitment: '3 months minimum',
  },
  {
    title: 'Managed Service (MSP)', subtitle: 'Outcome-based delivery', icon: Layers, featured: false,
    description: 'Fully managed IT service delivery with SLAs, reporting, and continuous improvement. Fixed monthly cost with predictable outcomes.',
    highlights: ['Fixed monthly cost', 'Full SLA coverage & penalties', 'Monthly reporting & reviews', 'Continuous improvement built in'],
    bestFor: 'Predictable IT operations, full outsourcing, cost control',
    commitment: '12 months minimum',
  },
  {
    title: 'Full-Time Employment (FTE)', subtitle: 'Permanent placement', icon: Building2, featured: false,
    description: 'Source and place permanent technical hires through our vetted talent pool. One-time placement fee with a guarantee period.',
    highlights: ['Pre-vetted candidates', 'Guarantee period (90 days)', 'One-time placement fee', 'Onboarding support included'],
    bestFor: 'Permanent headcount, strategic hires, team building',
    commitment: 'One-time engagement',
  },
]

export default function EngagementModelsPage() {
  return (
    <SubpageLayout
      title="Engagement Models"
      description="Choose the model that fits your business. From single dispatches to fully managed outcomes."
      icon={Users}
      parentHref="/client/services-rates"
      parentLabel="Services & Rates"
    >
      <div className="space-y-5">
        {models.map((model, index) => {
          const Icon = model.icon
          return (
            <div key={index} className={`relative bg-white border rounded-2xl p-6 shadow-sm transition-all hover:shadow-md ${model.featured ? 'border-teal-400 ring-1 ring-teal-100' : 'border-gray-200 hover:border-teal-300'}`}>
              {model.featured && (
                <div className="absolute -top-3 left-6">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-teal-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider">
                    <Star size={10} /> Most Popular
                  </span>
                </div>
              )}
              <div className="flex flex-col md:flex-row gap-5">
                <div className="flex items-start gap-4 md:w-1/2">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${model.featured ? 'bg-teal-100' : 'bg-teal-50'}`}>
                    <Icon size={22} className="text-teal-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{model.title}</h3>
                    <p className="text-xs font-semibold text-teal-600 mt-0.5">{model.subtitle}</p>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">{model.description}</p>
                  </div>
                </div>
                <div className="md:w-1/2 md:border-l md:border-gray-100 md:pl-5">
                  <div className="space-y-2 mb-4">
                    {model.highlights.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check size={14} className="text-teal-500 flex-shrink-0" />
                        <span className="text-gray-600">{h}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4 text-xs">
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <span className="text-gray-400 block">Best for</span>
                      <span className="text-gray-700 font-medium">{model.bestFor}</span>
                    </div>
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <span className="text-gray-400 block">Commitment</span>
                      <span className="text-gray-700 font-medium">{model.commitment}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
