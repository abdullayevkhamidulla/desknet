'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Wrench, Star, MapPin, Clock, Phone, Mail, Globe, Shield } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const ASSIGNMENTS = [
  {
    ticketId: 'TKT-2401',
    subject: 'VPN Gateway Down - Johannesburg',
    engineer: {
      name: 'Michael Chen',
      specialisation: 'Network Infrastructure & Security',
      location: 'Johannesburg, South Africa',
      rating: 4.9,
      completedJobs: 127,
      eta: 'On-site (arrived 15:55)',
      phone: '+27 82 555 0143',
      email: 'michael.chen@fixoreit.com',
      certifications: ['CCNP', 'CISM', 'CompTIA Security+'],
      languages: ['English', 'Mandarin'],
      status: 'on-site',
    },
  },
  {
    ticketId: 'TKT-2399',
    subject: 'Firewall Rule Change - Port 8443',
    engineer: {
      name: 'Amina Okafor',
      specialisation: 'Cybersecurity & Firewall Management',
      location: 'Nairobi, Kenya',
      rating: 4.8,
      completedJobs: 89,
      eta: 'Remote - Working on it',
      phone: '+254 722 555 089',
      email: 'amina.okafor@fixoreit.com',
      certifications: ['CISSP', 'Palo Alto PCNSA'],
      languages: ['English', 'Swahili'],
      status: 'working',
    },
  },
]

export default function EngineerPage() {
  const { t } = useTranslation()

  const statusLabel: Record<string, { text: string; bg: string }> = {
    'on-site': { text: t('client.feedback.onSite') || 'On-Site', bg: 'bg-emerald-100 text-emerald-700' },
    'working': { text: t('client.feedback.workingRemotely') || 'Working Remotely', bg: 'bg-blue-100 text-blue-700' },
    'en-route': { text: t('client.feedback.enRoute') || 'En Route', bg: 'bg-amber-100 text-amber-700' },
  }

  return (
    <SubpageLayout title={t('client.tickets.engineerAssignmentDetails')} description={t('client.tickets.engineerAssignmentDetailsDesc')} icon={Wrench} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      <div className="space-y-5">
        {ASSIGNMENTS.map((a) => {
          const st = statusLabel[a.engineer.status]
          return (
            <div key={a.ticketId} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Ticket header */}
              <div className="px-6 py-3 bg-gray-50/60 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-semibold text-teal-700">{a.ticketId}</span>
                  <span className="text-xs text-gray-400">{a.subject}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${st.bg}`}>{st.text}</span>
              </div>

              {/* Engineer Details */}
              <div className="p-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Avatar & Name */}
                  <div className="flex items-start gap-4 sm:w-1/3">
                    <div className="w-14 h-14 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
                      <span className="text-xl font-bold text-teal-600">{a.engineer.name.split(' ').map(n => n[0]).join('')}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900">{a.engineer.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{a.engineer.specialisation}</p>
                      <div className="flex items-center gap-1 mt-1.5">
                        <Star size={12} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs font-semibold text-gray-700">{a.engineer.rating}</span>
                        <span className="text-xs text-gray-400">({a.engineer.completedJobs} {t('jobs')})</span>
                      </div>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">{t('location')}</p>
                        <p className="text-sm text-gray-700">{a.engineer.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">{t('eta')}</p>
                        <p className="text-sm text-gray-700">{a.engineer.eta}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">{t('phone')}</p>
                        <p className="text-sm text-gray-700">{a.engineer.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Mail size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-400">{t('email')}</p>
                        <p className="text-sm text-gray-700">{a.engineer.email}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Certifications & Languages */}
                <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-gray-400" />
                    <div className="flex gap-1.5">
                      {a.engineer.certifications.map(c => (
                        <span key={c} className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[11px] font-medium rounded-md">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-gray-400" />
                    <p className="text-xs text-gray-500">{a.engineer.languages.join(', ')}</p>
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
