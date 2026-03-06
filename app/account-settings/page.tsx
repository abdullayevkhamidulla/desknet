'use client'

import React from "react"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import EngineerLayout from '@/components/engineer-layout'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
}

export default function AccountSettingsPage() {
  const { t } = useEngineerPortalTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    country: '',
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    showCurrent: false,
    showNew: false,
    showConfirm: false,
  })
  const [saveMessage, setSaveMessage] = useState('')
  const [profilePicture, setProfilePicture] = useState<string>('')

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) {
      window.location.href = '/login'
    } else {
      const userData = JSON.parse(currentUser)
      setUser(userData)
      setProfilePicture(userData.profilePicture || '')
      setFormData({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        country: userData.country,
      })
      setLoading(false)
    }
  }, [])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        setProfilePicture(result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveProfilePicture = () => {
    setProfilePicture('')
  }

  const handleSaveProfile = () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = users.map((u: any) =>
      u.id === user?.id
        ? { ...u, ...formData, profilePicture: profilePicture }
        : u
    )
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    localStorage.setItem('currentUser', JSON.stringify({ ...user, ...formData, profilePicture: profilePicture }))
    setSaveMessage('Profile updated successfully!')
    setTimeout(() => setSaveMessage(''), 3000)
  }

  const handleChangePassword = () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setSaveMessage('Please fill in all password fields')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setSaveMessage('New passwords do not match')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setSaveMessage('Password must be at least 6 characters')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex((u: any) => u.id === user?.id)

    if (userIndex === -1) {
      setSaveMessage('User not found')
      return
    }

    users[userIndex].password = passwordData.newPassword
    localStorage.setItem('users', JSON.stringify(users))

    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      showCurrent: false,
      showNew: false,
      showConfirm: false,
    })

    setSaveMessage('Password changed successfully!')
    setTimeout(() => setSaveMessage(''), 3000)
  }

  const handlePasswordChange = (field: string, value: string | boolean) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-white">{t('common.loading')}</div>
  }

  if (!user) {
    return null
  }

  return (
    <EngineerLayout>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{t('settings.title')}</h1>
          <p className="text-gray-600">{t('settings.generalSettings')}</p>
        </div>

        {saveMessage && (
          <div className="mb-6 p-4 rounded-lg bg-green-50 text-green-700 border border-green-200">
            {saveMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-8 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-4 font-medium transition-colors ${
              activeTab === 'profile'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t('profile.title')}
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`pb-4 font-medium transition-colors ${
              activeTab === 'security'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t('settings.securitySettings')}
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`pb-4 font-medium transition-colors ${
              activeTab === 'preferences'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t('settings.notificationSettings')}
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('profile.personalInfo')}</h2>

            <div className="space-y-6 max-w-2xl">
              {/* Profile Picture */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-4">{t('profile.uploadPhoto')}</label>
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-full bg-green-600 text-white font-bold flex items-center justify-center text-3xl overflow-hidden flex-shrink-0">
                    {profilePicture ? (
                      <img src={profilePicture || "/placeholder.svg"} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium cursor-pointer inline-block">
                      {t('profile.uploadPhoto')}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePictureChange}
                        className="hidden"
                      />
                    </label>
                    {profilePicture && (
                      <button
                        type="button"
                        onClick={handleRemoveProfilePicture}
                        className="ml-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                      >
                        {t('common.delete')}
                      </button>
                    )}
                    <p className="text-sm text-gray-600 mt-2">{t('profile.uploadPhotoSubtitle')}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">{t('profile.firstName')}</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">{t('profile.lastName')}</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">{t('profile.email')}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">{t('profile.country')}</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>

              <button
                onClick={handleSaveProfile}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                {t('profile.saveChanges')}
              </button>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Change Password</h2>

            <div className="space-y-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={passwordData.showCurrent ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                  <button
                    type="button"
                    onClick={() => handlePasswordChange('showCurrent', !passwordData.showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                  >
                    {passwordData.showCurrent ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={passwordData.showNew ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                  <button
                    type="button"
                    onClick={() => handlePasswordChange('showNew', !passwordData.showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                  >
                    {passwordData.showNew ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type={passwordData.showConfirm ? 'text' : 'password'}
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                  <button
                    type="button"
                    onClick={() => handlePasswordChange('showConfirm', !passwordData.showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                  >
                    {passwordData.showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              <button
                onClick={handleChangePassword}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                Change Password
              </button>
            </div>
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Preferences</h2>
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="email-notifications"
                  defaultChecked
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="email-notifications" className="text-gray-900 cursor-pointer">
                  Receive email notifications for messages and job opportunities
                </label>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="profile-visibility"
                  defaultChecked
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="profile-visibility" className="text-gray-900 cursor-pointer">
                  Make my profile visible to potential clients
                </label>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  id="marketing-emails"
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="marketing-emails" className="text-gray-900 cursor-pointer">
                  Receive marketing emails and platform updates
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </EngineerLayout>
  )
}
