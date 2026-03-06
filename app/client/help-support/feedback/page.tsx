'use client'

import SubpageLayout from '@/components/subpage-layout'
import { MessageCircle, Star, Send } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'

export default function FeedbackPage() {
  const { t } = useTranslation()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [category, setCategory] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  if (submitted) {
    return (
      <SubpageLayout
        title={t('feedback_submitFeedback')}
        description={t('feedback_shareExperience')}
        icon={MessageCircle}
        parentHref="/client/help-support"
        parentLabel={t('nav.helpSupport')}
      >
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Send size={28} className="text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t('feedback_thankYou')}</h2>
          <p className="text-gray-500 mb-6">{t('feedback_helpImprove')}</p>
          <button
            onClick={() => { setSubmitted(false); setRating(0); setCategory(''); setMessage('') }}
            className="px-5 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors"
          >
            {t('feedback_submitAnother')}
          </button>
        </div>
      </SubpageLayout>
    )
  }

  return (
    <SubpageLayout
      title={t('feedback_submitFeedback')}
      description={t('feedback_shareExperience')}
      icon={MessageCircle}
      parentHref="/client/help-support"
      parentLabel={t('nav.helpSupport')}
    >
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 max-w-2xl">
        {/* Rating */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-900 mb-3">{t('feedback_rateExperience')}</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  size={32}
                  className={`transition-colors ${
                    star <= (hover || rating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-200'
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              {rating === 5 ? t('feedback_excellent') : rating === 4 ? t('feedback_veryGood') : rating === 3 ? t('feedback_average') : rating === 2 ? t('feedback_belowAverage') : t('feedback_poor')}
            </p>
          )}
        </div>

        {/* Category */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('feedback_category')}</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors"
          >
            <option value="">{t('feedback_selectCategory')}</option>
            <option value="usability">{t('feedback_usabilityDesign')}</option>
            <option value="performance">{t('feedback_performance')}</option>
            <option value="features">{t('feedback_featureRequest')}</option>
            <option value="support">{t('feedback_supportQuality')}</option>
            <option value="billing">{t('feedback_billing')}</option>
            <option value="other">{t('feedback_other')}</option>
          </select>
        </div>

        {/* Message */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('feedback_yourFeedback')}</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder={t('feedback_tellUsPlaceholder')}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors resize-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(true)}
          disabled={!rating || !message.trim()}
          className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={16} />
          {t('feedback_submitButton')}
        </button>
      </div>
    </SubpageLayout>
  )
}
