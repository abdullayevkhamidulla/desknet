'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { MessageCircle, Send, Paperclip } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const COMMENTS = [
  {
    id: 1,
    author: 'James Sullivan',
    roleKey: 'fixoreitCoordinator',
    avatar: 'JS',
    avatarBg: 'bg-teal-600',
    time: 'Feb 6, 2026 - 14:45',
    message: 'Hi Sarah, I\'ve reviewed this ticket and assigned Michael Chen as the on-site engineer. He specialises in network infrastructure and should be with you within the hour.',
  },
  {
    id: 2,
    author: 'Sarah Mokoena',
    roleKey: 'client',
    avatar: 'SM',
    avatarBg: 'bg-indigo-600',
    time: 'Feb 6, 2026 - 14:52',
    message: 'Thanks James. The whole Johannesburg office is down - about 45 users affected. Please ask Michael to check in at reception on arrival.',
  },
  {
    id: 3,
    author: 'Michael Chen',
    roleKey: 'fieldEngineer',
    avatar: 'MC',
    avatarBg: 'bg-amber-600',
    time: 'Feb 6, 2026 - 15:55',
    message: 'I\'ve arrived on-site and checked in. Initial diagnosis points to a power surge that caused the gateway module to fail over. I have a replacement unit in my kit. Will proceed with swap and reconfiguration.',
  },
  {
    id: 4,
    author: 'Michael Chen',
    roleKey: 'fieldEngineer',
    avatar: 'MC',
    avatarBg: 'bg-amber-600',
    time: 'Feb 6, 2026 - 16:20',
    message: 'Module replaced and gateway is back online. VPN tunnels are re-establishing. Can someone from each department confirm connectivity? I\'ll stay on-site until we have full confirmation.',
  },
  {
    id: 5,
    author: 'James Sullivan',
    roleKey: 'fixoreitCoordinator',
    avatar: 'JS',
    avatarBg: 'bg-teal-600',
    time: 'Feb 6, 2026 - 16:25',
    message: 'Sarah, please confirm once all departments are back online so we can close this ticket. Michael will remain on-site.',
  },
]

export default function CommentsPage() {
  const [newComment, setNewComment] = useState('')
  const { t } = useTranslation()

  return (
    <SubpageLayout title={t('client.comments.ticketCommentsUpdates')} description={t('client.comments.viewLatestMessages')} icon={MessageCircle} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      {/* Ticket Context */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">TKT-2401 - VPN Gateway Down - Johannesburg Office</p>
          <p className="text-xs text-gray-400">{COMMENTS.length} {t('client.comments.comments')}</p>
        </div>
        <span className="px-2.5 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">{t('client.feedback.awaitingYourConfirmation')}</span>
      </div>

      {/* Comments Thread */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
          {COMMENTS.map((comment) => (
            <div key={comment.id} className="px-6 py-4">
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-full ${comment.avatarBg} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-xs font-bold text-white">{comment.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-gray-900">{comment.author}</span>
                    <span className="text-[11px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{t(`client.comments.${comment.roleKey}`)}</span>
                    <span className="text-[11px] text-gray-400 ml-auto font-mono">{comment.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{comment.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Reply Box */}
        <div className="px-6 py-4 bg-gray-50/60 border-t border-gray-100">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                placeholder={t('client.comments.typeYourReply')}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none"
              />
              <button className="absolute right-3 bottom-3 text-gray-400 hover:text-teal-600 transition-colors">
                <Paperclip size={16} />
              </button>
            </div>
            <button className="flex items-center gap-1.5 px-5 py-3 bg-teal-600 text-white text-sm font-medium rounded-xl hover:bg-teal-700 transition-colors">
              <Send size={14} /> {t('send')}
            </button>
          </div>
        </div>
      </div>
    </SubpageLayout>
  )
}
