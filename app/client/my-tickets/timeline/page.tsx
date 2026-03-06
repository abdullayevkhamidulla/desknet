'use client'

import SubpageLayout from '@/components/subpage-layout'
import { GitBranch, CheckCircle, Clock, AlertCircle, Circle, Wrench, MessageCircle } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const TIMELINE_EVENTS = [
  { time: 'Feb 6, 2026 - 14:32', labelKey: 'ticketOpenedLabel', descriptionParts: ['vpnGatewayDown', 'submittedBy', 'Sarah Mokoena'], icon: Circle, color: 'bg-blue-500' },
  { time: 'Feb 6, 2026 - 14:45', labelKey: 'assignedToCoordinatorLabel', descriptionParts: ['routedTo', 'James Sullivan', 'initial assessment'], icon: AlertCircle, color: 'bg-amber-500' },
  { time: 'Feb 6, 2026 - 15:10', labelKey: 'engineerDispatchedLabel', descriptionParts: ['assigned', 'Michael Chen', 'ETA 45 minutes to Johannesburg site'], icon: Wrench, color: 'bg-indigo-500' },
  { time: 'Feb 6, 2026 - 15:55', labelKey: 'engineerOnSiteLabel', descriptionParts: ['checkedIn', 'Johannesburg office', 'diagnosing gateway hardware'], icon: Wrench, color: 'bg-teal-500' },
  { time: 'Feb 6, 2026 - 16:20', labelKey: 'updateAddedLabel', descriptionKey: 'rootCauseIdentified', icon: MessageCircle, color: 'bg-cyan-500' },
  { time: 'Feb 6, 2026 - 17:30', labelKey: 'awaitingClientConfirmLabel', descriptionKey: 'vpnRestored', icon: Clock, color: 'bg-orange-500' },
]

export default function TimelinePage() {
  const { t } = useTranslation()

  return (
    <SubpageLayout title={t('client.tickets.ticketStatusTimeline')} description={t('client.tickets.ticketOpenedLabel')} icon={GitBranch} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      {/* Ticket Selector */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">TKT-2401</p>
          <p className="text-xs text-gray-500">{t('client.tickets.vpnGatewayDown')}</p>
        </div>
        <span className="px-2.5 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">{t('client.feedback.awaitingYourConfirmation')}</span>
      </div>

      {/* Timeline */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-gray-100" />

          <div className="space-y-6">
            {TIMELINE_EVENTS.map((event, i) => {
              const Icon = event.icon
              const isLast = i === TIMELINE_EVENTS.length - 1
              return (
                <div key={i} className="relative flex gap-4">
                  <div className={`w-8 h-8 rounded-full ${event.color} flex items-center justify-center flex-shrink-0 z-10 ring-4 ring-white`}>
                    <Icon size={14} className="text-white" />
                  </div>
                  <div className={`flex-1 ${isLast ? '' : 'pb-2'}`}>
                    <p className="text-sm font-semibold text-gray-900">{t(`client.tickets.${event.labelKey}`)}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                      {event.descriptionKey 
                        ? t(`client.tickets.${event.descriptionKey}`)
                        : event.descriptionParts ? event.descriptionParts.map((part, idx) => {
                            if (part.startsWith('VPN') || part.startsWith('Michael') || part.startsWith('James') || part.startsWith('Sarah') || part.includes('initial') || part.includes('ETA') || part.includes('Johannesburg') || part.includes('diagnosing') || part.includes('gateway')) {
                              return part;
                            }
                            return t(`client.timeline.${part}`);
                          }).join(' ')
                        : event.description
                      }
                    </p>
                    <p className="text-[11px] text-gray-400 mt-1.5 font-mono">{event.time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </SubpageLayout>
  )
}
