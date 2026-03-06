'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { FileText, Receipt, ShieldCheck, Clock, AlertTriangle, Scale, Headphones } from 'lucide-react'

const sections = [
  {
    icon: Receipt, title: 'Invoicing & Payment Terms',
    items: [
      'Invoices are issued monthly in arrears, based on approved billing advice.',
      'Standard payment terms are Net 30 days from invoice date.',
      'Invoices are denominated in the agreed contract currency (USD, EUR, or GBP).',
      'Late payment may incur interest charges at 1.5% per month on overdue balances.',
      'Purchase order (PO) numbers must be provided before service delivery where required.',
    ],
  },
  {
    icon: ShieldCheck, title: 'Quality Assurance & Guarantees',
    items: [
      'All engineers are pre-vetted with background checks, reference verification, and technical assessments.',
      'Contract placements include a replacement guarantee: if an engineer underperforms or leaves within the first 30 days, a replacement is provided at no additional cost.',
      'FTE placements carry a 90-day guarantee period.',
      'Service Level Agreements (SLAs) are defined per engagement with measurable KPIs.',
      'Quarterly business reviews are included for contract and MSP engagements.',
    ],
  },
  {
    icon: Clock, title: 'Working Hours & Overtime',
    items: [
      'Standard working day is 8 hours unless otherwise agreed in the Statement of Work.',
      'Overtime rates apply beyond standard hours: 1.5x for weekdays, 2x for weekends and public holidays.',
      'On-call / standby rates may be negotiated separately.',
      'Travel time to and from client sites is typically included in the day rate for dispatch engagements.',
      'Night shift and out-of-hours work attract a premium rate as defined in the engagement terms.',
    ],
  },
  {
    icon: Scale, title: 'Liability & Indemnity',
    items: [
      'DeskNet maintains professional indemnity insurance and public liability insurance.',
      'Liability is capped as per the executed Master Service Agreement (MSA).',
      'Engineers operate under DeskNet supervision but follow client site policies and procedures.',
      'Client data is handled in compliance with applicable data protection regulations (GDPR, POPIA, etc.).',
      'Any intellectual property created during engagements is addressed in the relevant Statement of Work.',
    ],
  },
  {
    icon: Headphones, title: 'Escalation & Dispute Resolution',
    items: [
      'Service issues should be raised with your assigned DeskNet coordinator in the first instance.',
      'Unresolved issues may be escalated to the Account Manager and then to senior management.',
      'Formal disputes are handled through the dispute resolution process defined in the MSA.',
      'All commercial disputes are subject to the jurisdiction specified in the contract.',
      'DeskNet aims to acknowledge all escalations within 4 business hours.',
    ],
  },
]

export default function CommercialNotesPage() {
  return (
    <SubpageLayout
      title="Commercial Notes & Disclaimers"
      description="Important commercial terms, conditions, and disclaimers applicable to all DeskNet engagements."
      icon={FileText}
      parentHref="/client/services-rates"
      parentLabel="Services & Rates"
    >
      <div className="space-y-5">
        {sections.map((section, i) => {
          const Icon = section.icon
          return (
            <div key={i} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-teal-600" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">{section.title}</h3>
              </div>
              <div className="p-6 space-y-3">
                {section.items.map((item, j) => (
                  <div key={j} className="flex items-start gap-3 text-sm">
                    <span className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-gray-500 mt-0.5">{j + 1}</span>
                    <p className="text-gray-600 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Legal disclaimer */}
      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-900">General Disclaimer</p>
          <p className="text-xs text-amber-700 mt-1 leading-relaxed">
            The information on this page is provided for general guidance only and does not constitute a contractual obligation. All services are governed by the executed Master Service Agreement (MSA) and relevant Statements of Work (SOW). In the event of any conflict between this page and the MSA, the MSA shall prevail. DeskNet reserves the right to update these terms with reasonable notice.
          </p>
        </div>
      </div>
    </SubpageLayout>
  )
}
