'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { CheckSquare, Star, ThumbsUp, Clock, AlertCircle } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const PENDING_COMPLETION = [
  {
    ticketId: 'TKT-2401',
    subject: 'VPN Gateway Down - Johannesburg',
    engineer: 'Michael Chen',
    resolvedAt: 'Feb 6, 2026 - 16:20',
    summary: 'Gateway module replaced after power surge. All VPN tunnels restored. Tested connectivity across all departments.',
    status: 'awaiting-confirmation',
  },
]

const COMPLETED = [
  {
    ticketId: 'TKT-2395',
    subject: 'Printer Network Config - 3rd Floor',
    engineer: 'David Kwame',
    resolvedAt: 'Jan 30, 2026 - 11:40',
    summary: 'Printer connected to corporate network. Drivers deployed via GPO. Test prints successful.',
    rating: 5,
    feedback: 'Quick and professional. Printer works perfectly.',
    status: 'completed',
  },
  {
    ticketId: 'TKT-2390',
    subject: 'Ransomware Alert - False Positive Investigation',
    engineer: 'Amina Okafor',
    resolvedAt: 'Jan 27, 2026 - 09:15',
    summary: 'Alert triggered by legitimate backup software update. Whitelist rule added. No evidence of compromise.',
    rating: 5,
    feedback: 'Thorough investigation and clear explanation. Very reassuring.',
    status: 'completed',
  },
]

export default function CompletionPage() {
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({})
  const { t } = useTranslation()

  return (
    <SubpageLayout title={t('client.feedback.completionFeedback')} description={t('client.feedback.confirmTicketResolution')} icon={CheckSquare} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      {/* Pending Confirmation */}
      {PENDING_COMPLETION.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Clock size={16} className="text-amber-500" />
            {t('client.feedback.awaitingYourConfirmation')} ({PENDING_COMPLETION.length})
          </h2>
          <div className="space-y-4">
            {PENDING_COMPLETION.map((ticket) => (
              <div key={ticket.ticketId} className="bg-white border-2 border-amber-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-amber-100 bg-amber-50/40">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-mono font-semibold text-teal-700">{ticket.ticketId}</span>
                        <span className="text-sm font-semibold text-gray-900">{ticket.subject}</span>
                      </div>
                      <p className="text-xs text-gray-500">{t('client.timeline.resolvedBy')} {ticket.engineer} {t('client.timeline.on')} {ticket.resolvedAt}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full flex items-center gap-1">
                      <AlertCircle size={12} /> {t('client.feedback.actionRequired')}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-600 mb-5 leading-relaxed">{ticket.summary}</p>

                  {/* Rating */}
                  <div className="mb-4">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('client.feedback.rateTheEngineer')}</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRatings({ ...ratings, [ticket.ticketId]: star })}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            size={24}
                            className={`${(ratings[ticket.ticketId] || 0) >= star ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} transition-colors`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feedback */}
                  <div className="mb-5">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">{t('client.feedback.yourFeedback')}</label>
                    <textarea
                      placeholder={t('client.feedback.howWasYourExperience')}
                      value={feedbacks[ticket.ticketId] || ''}
                      onChange={(e) => setFeedbacks({ ...feedbacks, [ticket.ticketId]: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button className="flex items-center gap-1.5 px-5 py-2.5 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">
                      <ThumbsUp size={14} /> {t('client.feedback.confirmResolution')}
                    </button>
                    <button className="px-5 py-2.5 bg-transparent text-sm font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      {t('client.feedback.reopenTicket')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Previously Completed */}
      <div>
        <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
          <CheckSquare size={16} className="text-emerald-500" />
          {t('client.feedback.completedRated')} ({COMPLETED.length})
        </h2>
        <div className="space-y-3">
          {COMPLETED.map((ticket) => (
            <div key={ticket.ticketId} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-mono font-semibold text-teal-700">{ticket.ticketId}</span>
                    <span className="text-sm font-medium text-gray-900">{ticket.subject}</span>
                  </div>
                  <p className="text-xs text-gray-400">{t('client.timeline.resolvedBy')} {ticket.engineer} {t('client.timeline.on')} {ticket.resolvedAt}</p>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={14} className={`${s <= (ticket.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-500 italic">{'"'}{ticket.feedback}{'"'}</p>
            </div>
          ))}
        </div>
      </div>
    </SubpageLayout>
  )
}
