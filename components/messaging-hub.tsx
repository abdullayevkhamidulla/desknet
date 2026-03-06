'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Send, Paperclip, FileText, Download, Search, Users, Check, CheckCheck,
  ArrowLeft, MessageCircle, Ticket, Bell, Shield, Lock, X, ImageIcon,
  File, Clock, AlertCircle, CheckCircle2, Info, ChevronDown, Plus, Filter
} from 'lucide-react'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

/* ──────────── Types ──────────── */

interface Attachment {
  id: string
  name: string
  type: 'image' | 'file'
  url: string
  size?: number
}

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  created_at: string
  is_read: boolean
  read_at?: string
  attachments?: Attachment[]
  sender_first_name?: string
  sender_last_name?: string
  sender_avatar?: string
}

interface Conversation {
  partner_id: string
  first_name: string
  last_name: string
  email?: string
  profile_picture?: string
  role?: string
  last_message: string
  last_message_time: string
  unread_count: number
  is_online?: boolean
  last_seen?: string
}

interface SystemNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'ticket'
  title: string
  message: string
  time: string
  read: boolean
  actionUrl?: string
}

interface MessagingHubProps {
  currentUserId: string
  currentUserName: string
  currentUserRole: string
  initialRecipientId?: string
  initialRecipientName?: string
  initialTab?: 'messages' | 'tickets' | 'notifications'
  isAdmin?: boolean
}

type ActiveTab = 'messages' | 'tickets' | 'notifications'

/* ──────────── Helpers ──────────── */

const isValidUUID = (str: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)

const getTimeAgo = (timestamp: string) => {
  if (!timestamp) return ''
  const now = new Date()
  const then = new Date(timestamp)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffMins < 1) return 'now'
  if (diffMins < 60) return `${diffMins}m`
  if (diffHours < 24) return `${diffHours}h`
  if (diffDays < 7) return `${diffDays}d`
  return then.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

const formatMessageTime = (timestamp: string) =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const formatLastSeen = (timestamp?: string) => {
  if (!timestamp) return 'Offline'
  const diffMins = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000)
  if (diffMins < 1) return 'last seen just now'
  if (diffMins < 60) return `last seen ${diffMins}m ago`
  if (diffMins < 1440) return `last seen ${Math.floor(diffMins / 60)}h ago`
  return `last seen ${new Date(timestamp).toLocaleDateString()}`
}

const formatFileSize = (bytes?: number) => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

/* ──────────── Component ──────────── */

export default function MessagingHub({
  currentUserId,
  currentUserName,
  currentUserRole,
  initialRecipientId,
  initialRecipientName,
  initialTab,
  isAdmin = false,
}: MessagingHubProps) {
  const { t } = useEngineerPortalTranslation()
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab || 'messages')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [allUsers, setAllUsers] = useState<any[]>([])
  const [showNewConversation, setShowNewConversation] = useState(false)
  const [isMobileViewingChat, setIsMobileViewingChat] = useState(false)
  const [selectedUserInfo, setSelectedUserInfo] = useState<Conversation | null>(null)
  const [notifications, setNotifications] = useState<SystemNotification[]>([])
  const [ticketFilter, setTicketFilter] = useState<string>('all')

  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const initializedRef = useRef(false)
  const shouldScrollRef = useRef(true)

  /* ── Data loading ── */

  const loadConversations = useCallback(async () => {
    if (!isValidUUID(currentUserId)) { setLoading(false); return }
    try {
      const response = await fetch(`/api/messages/conversations?userId=${currentUserId}`)
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
        if (initialRecipientId && initialRecipientName && !initializedRef.current) {
          initializedRef.current = true
          const exists = data.conversations?.some((c: Conversation) => c.partner_id === initialRecipientId)
          if (!exists) {
            const nameParts = decodeURIComponent(initialRecipientName).split(' ')
            const tempConv: Conversation = {
              partner_id: initialRecipientId,
              first_name: nameParts[0] || '',
              last_name: nameParts.slice(1).join(' ') || '',
              email: '',
              last_message: '',
              last_message_time: new Date().toISOString(),
              unread_count: 0,
              is_online: false,
            }
            setConversations(prev => [tempConv, ...prev.filter(c => c.partner_id !== initialRecipientId)])
            setSelectedConversation(initialRecipientId)
            setSelectedUserInfo(tempConv)
            setIsMobileViewingChat(true)
          } else {
            const conv = data.conversations.find((c: Conversation) => c.partner_id === initialRecipientId)
            if (conv) {
              setSelectedConversation(initialRecipientId)
              setSelectedUserInfo(conv)
              setIsMobileViewingChat(true)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }, [currentUserId, initialRecipientId, initialRecipientName])

  const loadMessages = useCallback(async (partnerId: string) => {
    if (!isValidUUID(currentUserId) || !isValidUUID(partnerId)) return
    setMessagesLoading(true)
    try {
      const response = await fetch(`/api/messages?userId=${currentUserId}&conversationWith=${partnerId}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
        shouldScrollRef.current = true
        const unreadIds = (data.messages || [])
          .filter((m: Message) => m.receiver_id === currentUserId && !m.is_read)
          .map((m: Message) => m.id)
        if (unreadIds.length > 0) {
          await fetch('/api/messages', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messageIds: unreadIds, readBy: currentUserId }),
          })
          loadConversations()
        }
      }
    } catch (error) {
      console.error('Error loading messages:', error)
    } finally {
      setMessagesLoading(false)
    }
  }, [currentUserId, loadConversations])

  const loadAllUsers = useCallback(async () => {
    try {
      const response = await fetch('/api/engineers')
      if (response.ok) {
        const data = await response.json()
        setAllUsers((data.engineers || []).filter((u: any) => u.id !== currentUserId))
      }
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }, [currentUserId])

  const updateOnlineStatus = useCallback(async (isOnline: boolean) => {
    if (!isValidUUID(currentUserId)) return
    try {
      await fetch('/api/users/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, isOnline }),
      })
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }, [currentUserId])

  /* Generate demo system notifications */
  const loadNotifications = useCallback(() => {
    const stored = localStorage.getItem(`notifications_${currentUserId}`)
    if (stored) {
      setNotifications(JSON.parse(stored))
      return
    }
    const demoNotifs: SystemNotification[] = [
      {
        id: 'n1', type: 'success', title: 'Profile Verified',
        message: 'Your profile has been reviewed and verified by the FixoreIT team.',
        time: new Date(Date.now() - 3600000).toISOString(), read: false,
      },
      {
        id: 'n2', type: 'info', title: 'New Job Match',
        message: 'A new job matching your skills has been posted: "Network Engineer - London".',
        time: new Date(Date.now() - 7200000).toISOString(), read: false,
        actionUrl: '/jobs',
      },
      {
        id: 'n3', type: 'ticket', title: 'Ticket #1042 Updated',
        message: 'Your support ticket has been assigned to a coordinator. Expect a response within 24 hours.',
        time: new Date(Date.now() - 86400000).toISOString(), read: true,
      },
      {
        id: 'n4', type: 'warning', title: 'Document Expiring',
        message: 'Your certification "CCNA" is expiring in 30 days. Please upload an updated copy.',
        time: new Date(Date.now() - 172800000).toISOString(), read: true,
      },
      {
        id: 'n5', type: 'info', title: 'Platform Update',
        message: 'We have updated our messaging system with file sharing and ticket-based conversations.',
        time: new Date(Date.now() - 259200000).toISOString(), read: true,
      },
    ]
    setNotifications(demoNotifs)
    localStorage.setItem(`notifications_${currentUserId}`, JSON.stringify(demoNotifs))
  }, [currentUserId])

  /* ── Effects ── */

  useEffect(() => {
    loadConversations()
    loadAllUsers()
    loadNotifications()
    updateOnlineStatus(true)
    const interval = setInterval(() => {
      loadConversations()
      if (selectedConversation) loadMessages(selectedConversation)
    }, 5000)
    return () => { clearInterval(interval); updateOnlineStatus(false) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation)
      const userInfo = conversations.find(c => c.partner_id === selectedConversation)
      if (userInfo) setSelectedUserInfo(userInfo)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConversation])

  useEffect(() => {
    if (shouldScrollRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
      shouldScrollRef.current = false
    }
  }, [messages])

  /* ── Handlers ── */

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current
      shouldScrollRef.current = scrollHeight - scrollTop - clientHeight < 100
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    Array.from(files).forEach(file => {
      const reader = new FileReader()
      reader.onload = event => {
        setAttachments(prev => [...prev, {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: event.target?.result as string,
          size: file.size,
        }])
      }
      reader.readAsDataURL(file)
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSendMessage = async () => {
    if ((!messageInput.trim() && attachments.length === 0) || !selectedConversation) return
    if (!isValidUUID(currentUserId) || !isValidUUID(selectedConversation)) return
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: selectedConversation,
          content: messageInput.trim(),
          attachments: attachments.length > 0 ? attachments : undefined,
        }),
      })
      if (response.ok) {
        setMessageInput('')
        setAttachments([])
        shouldScrollRef.current = true
        loadMessages(selectedConversation)
        loadConversations()
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const startNewConversation = (user: any) => {
    const newConv: Conversation = {
      partner_id: user.id,
      first_name: user.first_name || user.firstName || '',
      last_name: user.last_name || user.lastName || '',
      email: user.email || '',
      profile_picture: user.profile_picture || user.profilePicture,
      role: user.role,
      last_message: '',
      last_message_time: new Date().toISOString(),
      unread_count: 0,
      is_online: false,
    }
    if (!conversations.some(c => c.partner_id === user.id)) {
      setConversations(prev => [newConv, ...prev])
    }
    setSelectedConversation(user.id)
    setSelectedUserInfo(newConv)
    setShowNewConversation(false)
    setIsMobileViewingChat(true)
  }

  const markNotificationRead = (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n)
      localStorage.setItem(`notifications_${currentUserId}`, JSON.stringify(updated))
      return updated
    })
  }

  const markAllNotificationsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }))
      localStorage.setItem(`notifications_${currentUserId}`, JSON.stringify(updated))
      return updated
    })
  }

  /* ── Derived ── */

  const totalUnread = conversations.reduce((sum, c) => sum + c.unread_count, 0)
  const unreadNotifCount = notifications.filter(n => !n.read).length

  const filteredConversations = conversations.filter(c =>
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredUsers = allUsers.filter(u => {
    const name = `${u.first_name || u.firstName || ''} ${u.last_name || u.lastName || ''}`.toLowerCase()
    return name.includes(searchQuery.toLowerCase()) || (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  })

  /* ── Tab definitions ── */

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'messages', label: 'Messages', icon: <MessageCircle size={18} />, count: totalUnread },
    { id: 'tickets', label: 'Tickets', icon: <Ticket size={18} /> },
    { id: 'notifications', label: 'Alerts', icon: <Bell size={18} />, count: unreadNotifCount },
  ]

  /* ──────────── Render ──────────── */

  return (
    <div className="flex-1 overflow-y-auto border-foreground">
      <div className="w-full">
        {/* ── Tab Navigation ── */}
        <div className="px-4 lg:px-6 pt-6 pb-0 border-b border-border">
          <div className="flex gap-2">
            {tabs.map(tab => (
              null
            ))}
          </div>
        </div>

        {/* ── Messages Tab ── */}
        {activeTab === 'messages' && (
        <div className="h-[calc(100vh-260px)] min-h-[500px] bg-gradient-to-b from-background via-background to-background/98 overflow-hidden shadow-none flex w-full rounded-2xl border border-border/30">
          {/* Sidebar */}
          <div className={`${isMobileViewingChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 border-r border-border/40 flex-col bg-gradient-to-b from-card/60 via-card/40 to-background/40 backdrop-blur-sm`}>
            {/* Sidebar header */}
            <div className="px-5 py-4 border-b border-border/20 bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{t('messages.conversations')}</h2>
                  <p className="text-xs text-muted-foreground/60 mt-1">{filteredConversations.length} {filteredConversations.length === 1 ? 'conversation' : 'conversations'}</p>
                </div>
                <button
                  onClick={() => setShowNewConversation(!showNewConversation)}
                  className={`p-2 rounded-lg transition-colors ${showNewConversation ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                  title="New conversation"
                >
                  <Plus size={18} />
                </button>
              </div>
              <div className="relative group">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 pointer-events-none group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('messages.searchConversations')}
                  className="w-full pl-10 pr-4 py-2.5 bg-secondary/40 border border-border/40 rounded-xl text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/70 focus:bg-secondary/60 transition-all duration-200 hover:bg-secondary/50 hover:border-border/60"
                />
              </div>
            </div>

            {/* New conversation panel */}
            {showNewConversation && (
              <div className="border-b border-border p-4 bg-secondary/30">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Start New Chat</h3>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {filteredUsers.map(user => (
                    <button
                      key={user.id}
                      onClick={() => startNewConversation(user)}
                      className="w-full p-2.5 text-left hover:bg-secondary rounded-lg transition-colors flex items-center gap-3"
                    >
                      <div className="relative flex-shrink-0">
                        {user.profile_picture || user.photo_file ? (
                          <img src={user.profile_picture || user.photo_file} alt="" className="w-9 h-9 rounded-full object-cover" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center text-primary-foreground font-semibold text-sm">
                            {(user.first_name || user.firstName || 'U').charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {user.first_name || user.firstName || ''} {user.last_name || user.lastName || ''}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground capitalize">{user.role}</span>
                    </button>
                  ))}
                  {filteredUsers.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No users found</p>
                  )}
                </div>
              </div>
            )}

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="w-28 h-28 bg-gradient-to-br from-primary/20 to-accent/15 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-md border border-primary/10">
                    <MessageCircle size={48} className="text-primary/50" />
                  </div>
                  <h3 className="text-foreground font-bold text-lg mb-3">
                    {conversations.length === 0 ? t('messages.noConversationsYet') : t('messages.noResults')}
                  </h3>
                  <p className="text-muted-foreground/70 text-sm max-w-xs leading-relaxed">{t('messages.startNewChat')}</p>
                  <div className="mt-6 px-3 py-2 bg-primary/5 border border-primary/20 rounded-lg">
                    <p className="text-xs text-primary/70 font-medium">💡 {t('messages.startNewChat')}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {filteredConversations.map(conv => (
                    <button
                      key={conv.partner_id}
                      onClick={() => {
                        setSelectedConversation(conv.partner_id)
                        setSelectedUserInfo(conv)
                        setIsMobileViewingChat(true)
                        shouldScrollRef.current = true
                      }}
                      className={`w-full px-4 py-3.5 text-left transition-all duration-200 flex items-center gap-3 rounded-xl border ${
                        selectedConversation === conv.partner_id
                          ? 'bg-gradient-to-r from-primary/20 to-primary/10 border-primary/40 shadow-md backdrop-blur-sm'
                          : 'border-transparent hover:bg-secondary/40 hover:border-border/40'
                      }`}
                    >
                    <div className="relative flex-shrink-0">
                      {conv.profile_picture ? (
                        <img src={conv.profile_picture || "/placeholder.svg"} alt="" className="w-11 h-11 rounded-full object-cover" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center text-primary-foreground font-semibold">
                          {conv.first_name?.charAt(0).toUpperCase() || '?'}
                        </div>
                      )}
                      {conv.is_online && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="font-semibold text-foreground text-sm truncate">
                          {conv.first_name} {conv.last_name}
                        </p>
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                          {conv.last_message_time ? getTimeAgo(conv.last_message_time) : ''}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground truncate pr-2">
                          {conv.last_message || 'No messages yet'}
                        </p>
                        {conv.unread_count > 0 && (
                          <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-primary-foreground bg-primary rounded-full">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`${isMobileViewingChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-gradient-to-b from-background via-background to-background/95`}>
            {selectedConversation && selectedUserInfo ? (
              <>
                {/* Chat header */}
                <div className="px-5 py-4 bg-gradient-to-r from-card/60 to-card/40 border-b border-border/30 flex items-center gap-4 backdrop-blur-sm">
                  <button
                    onClick={() => { setIsMobileViewingChat(false); setSelectedConversation(null) }}
                    className="md:hidden p-2 -ml-2 hover:bg-secondary/40 rounded-lg transition-colors duration-200"
                  >
                    <ArrowLeft size={22} className="text-muted-foreground" />
                  </button>
                  <div className="relative flex-shrink-0">
                    {selectedUserInfo.profile_picture ? (
                      <img src={selectedUserInfo.profile_picture || "/placeholder.svg"} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-primary/20 shadow-md" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center text-primary-foreground font-semibold text-lg shadow-md">
                        {selectedUserInfo.first_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                    )}
                    {selectedUserInfo.is_online && (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-background shadow-md" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-base truncate">
                      {selectedUserInfo.first_name} {selectedUserInfo.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      {selectedUserInfo.is_online ? (
                        <span className="text-green-500 font-medium">● Online</span>
                      ) : formatLastSeen(selectedUserInfo.last_seen)}
                    </p>
                  </div>
                  {selectedUserInfo.role && (
                    <span className="hidden sm:inline-flex text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary/80 capitalize font-medium border border-primary/20">
                      {selectedUserInfo.role}
                    </span>
                  )}
                </div>

                {/* Messages */}
                <div
                  ref={messagesContainerRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-y-auto p-4 space-y-3"
                >
                  {messagesLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mb-4">
                        <MessageCircle size={32} className="text-muted-foreground" />
                      </div>
                      <p className="text-foreground font-medium">No messages yet</p>
                      <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                        Send a message to start the conversation. All messages are encrypted and secure.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Encryption notice */}
                      <div className="flex justify-center mb-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60 bg-secondary/50 px-3 py-1.5 rounded-full">
                          <Lock size={10} />
                          <span>Messages are secured with encryption</span>
                        </div>
                      </div>
                      {messages.map(message => {
                        const isMine = message.sender_id === currentUserId
                        return (
                          <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                              isMine
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-card text-foreground rounded-bl-md border border-border'
                            }`}>
                              {message.content && (
                                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                              )}
                              {/* Attachments */}
                              {message.attachments && message.attachments.length > 0 && (
                                <div className="mt-2 space-y-2">
                                  {message.attachments.map(att => (
                                    <div key={att.id}>
                                      {att.type === 'image' ? (
                                        <a href={att.url} target="_blank" rel="noopener noreferrer">
                                          <img src={att.url || '/placeholder.svg'} alt={att.name} className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity" />
                                        </a>
                                      ) : (
                                        <a
                                          href={att.url}
                                          download={att.name}
                                          className={`flex items-center gap-2 p-2.5 rounded-lg transition-colors ${
                                            isMine ? 'bg-primary-foreground/10 hover:bg-primary-foreground/20' : 'bg-secondary hover:bg-secondary/80'
                                          }`}
                                        >
                                          <FileText size={16} />
                                          <span className="text-xs truncate flex-1">{att.name}</span>
                                          <span className="text-xs opacity-70">{formatFileSize(att.size)}</span>
                                          <Download size={14} />
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className={`flex items-center justify-end gap-1 mt-1 ${isMine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                                <span className="text-xs">{formatMessageTime(message.created_at)}</span>
                                {isMine && (
                                  message.is_read
                                    ? <CheckCheck size={14} className="text-primary-foreground/80" />
                                    : <Check size={14} />
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input area */}
                <div className="p-4 bg-gradient-to-t from-card/80 to-card/50 border-t border-border/30 backdrop-blur-sm">
                  {attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {attachments.map(att => (
                        <div key={att.id} className="relative group bg-secondary rounded-lg p-2 flex items-center gap-2">
                          {att.type === 'image' ? (
                            <img src={att.url || '/placeholder.svg'} alt={att.name} className="w-12 h-12 object-cover rounded" />
                          ) : (
                            <div className="w-12 h-12 bg-secondary/80 rounded flex items-center justify-center">
                              <FileText size={20} className="text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground truncate max-w-[100px]">{att.name}</p>
                            <p className="text-xs text-muted-foreground">{formatFileSize(att.size)}</p>
                          </div>
                          <button
                            onClick={() => setAttachments(prev => prev.filter(a => a.id !== att.id))}
                            className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      multiple
                      className="hidden"
                      accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx,.zip,.rar"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors flex-shrink-0"
                      title="Attach files"
                    >
                      <Paperclip size={20} />
                    </button>
                    <input
                      type="text"
                      value={messageInput}
                      onChange={e => setMessageInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          handleSendMessage()
                        }
                      }}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() && attachments.length === 0}
                      className="p-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground/60">
                      <span className="flex items-center gap-1"><ImageIcon size={12} /> Images</span>
                      <span className="flex items-center gap-1"><File size={12} /> Documents</span>
                      <span className="flex items-center gap-1"><FileText size={12} /> PDF</span>
                    </div>
                    <p className="text-xs text-muted-foreground/60">Max 10MB per file</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center max-w-md">
                  <div className="w-32 h-32 bg-gradient-to-br from-primary/15 to-accent/10 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg border border-primary/10">
                    <MessageCircle size={56} className="text-primary/40" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-foreground">{t('messages.selectConversation')}</h3>
                  <p className="text-muted-foreground/70 mb-6 leading-relaxed">Select a conversation from the list to start messaging</p>
                  <div className="flex gap-2 justify-center">
                    <div className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-xs text-primary/70 font-medium">💬 Start a new conversation</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tickets Tab ── */}
      {activeTab === 'tickets' && (
        <TicketConversationsTab
          ticketFilter={ticketFilter}
          setTicketFilter={setTicketFilter}
          currentUserRole={currentUserRole}
        />
      )}

      {/* ── Notifications Tab ── */}
      {activeTab === 'notifications' && (
        <NotificationsTab
          notifications={notifications}
          onMarkRead={markNotificationRead}
          onMarkAllRead={markAllNotificationsRead}
        />
      )}
      </div>
    </div>
  )
}

/* ──────────── Ticket Conversations Tab ──────────── */

function TicketConversationsTab({
  ticketFilter,
  setTicketFilter,
  currentUserRole,
}: {
  ticketFilter: string
  setTicketFilter: (f: string) => void
  currentUserRole: string
}) {
  const demoTickets = [
    { id: 'TK-1042', subject: 'Network Switch Replacement - Frankfurt Office', status: 'open', priority: 'high', assignee: 'Ahmed K.', lastUpdate: '2h ago', messages: 4 },
    { id: 'TK-1038', subject: 'Server Room HVAC Maintenance Scheduled', status: 'in-progress', priority: 'medium', assignee: 'Lena M.', lastUpdate: '5h ago', messages: 7 },
    { id: 'TK-1035', subject: 'Firewall Configuration Update - London', status: 'awaiting', priority: 'high', assignee: 'James P.', lastUpdate: '1d ago', messages: 12 },
    { id: 'TK-1029', subject: 'Workstation Deployment - Dubai Branch', status: 'closed', priority: 'low', assignee: 'Sara N.', lastUpdate: '3d ago', messages: 9 },
    { id: 'TK-1025', subject: 'VPN Gateway Troubleshooting', status: 'open', priority: 'medium', assignee: 'Unassigned', lastUpdate: '4h ago', messages: 2 },
    { id: 'TK-1020', subject: 'Cable Infrastructure Audit - Berlin HQ', status: 'closed', priority: 'low', assignee: 'Marcus R.', lastUpdate: '1w ago', messages: 15 },
  ]

  const filteredTickets = ticketFilter === 'all'
    ? demoTickets
    : demoTickets.filter(t => t.status === ticketFilter)

  const statusColors: Record<string, string> = {
    'open': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'in-progress': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'awaiting': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    'closed': 'bg-muted text-muted-foreground border-border',
  }

  const priorityColors: Record<string, string> = {
    'high': 'text-red-400',
    'medium': 'text-amber-400',
    'low': 'text-muted-foreground',
  }

  return (
    <div className="bg-white w-full overflow-hidden">
      {/* Ticket header */}
      <div className="px-4 lg:px-6 pt-6 pb-4 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">Ticket Conversations</h2>
            <p className="text-sm text-muted-foreground">View and respond to ticket-based discussions</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-muted-foreground" />
            <select
              value={ticketFilter}
              onChange={e => setTicketFilter(e.target.value)}
              className="text-sm text-foreground border border-border rounded-lg px-3 py-2 bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">All Tickets</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="awaiting">Awaiting Response</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ticket list */}
      <div className="divide-y divide-border">
        {filteredTickets.map(ticket => (
          <div
            key={ticket.id}
            className="p-4 lg:px-6 hover:bg-secondary/30 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-0.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  ticket.status === 'closed' ? 'bg-secondary' : 'bg-primary/10'
                }`}>
                  <Ticket size={18} className={ticket.status === 'closed' ? 'text-muted-foreground' : 'text-primary'} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono text-primary font-semibold">{ticket.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[ticket.status]}`}>
                        {ticket.status.replace('-', ' ')}
                      </span>
                      <span className={`text-xs ${priorityColors[ticket.priority]}`}>
                        {ticket.priority === 'high' && <AlertCircle size={12} className="inline mr-0.5" />}
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">{ticket.subject}</p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{ticket.lastUpdate}</span>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-xs text-muted-foreground">Assigned: <span className="text-foreground">{ticket.assignee}</span></span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MessageCircle size={12} /> {ticket.messages} messages
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredTickets.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Ticket size={28} className="text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium mb-1">No tickets found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your filter to see more results.</p>
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="p-4 lg:px-6 border-t border-border bg-secondary/20">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {filteredTickets.length} of {6} tickets
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
            <Shield size={12} />
            <span>All ticket conversations are logged and auditable</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ──────────── Notifications Tab ──────────── */

function NotificationsTab({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  notifications: SystemNotification[]
  onMarkRead: (id: string) => void
  onMarkAllRead: () => void
}) {
  const notifIcons: Record<string, React.ReactNode> = {
    info: <Info size={18} className="text-blue-400" />,
    success: <CheckCircle2 size={18} className="text-green-400" />,
    warning: <AlertCircle size={18} className="text-amber-400" />,
    ticket: <Ticket size={18} className="text-primary" />,
  }

  const notifBg: Record<string, string> = {
    info: 'bg-blue-500/10 border-blue-500/20',
    success: 'bg-green-500/10 border-green-500/20',
    warning: 'bg-amber-500/10 border-amber-500/20',
    ticket: 'bg-primary/10 border-primary/20',
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="bg-white w-full overflow-hidden">
      {/* Header */}
      <div className="px-4 lg:px-6 pt-6 pb-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">System Notifications</h2>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Notification list */}
      <div className="divide-y divide-border">
        {notifications.map(notif => (
          <div
            key={notif.id}
            onClick={() => !notif.read && onMarkRead(notif.id)}
            className={`p-4 lg:px-6 transition-colors cursor-pointer ${
              !notif.read ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-secondary/30'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border ${notifBg[notif.type]}`}>
                {notifIcons[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold ${!notif.read ? 'text-foreground' : 'text-foreground/80'}`}>
                      {notif.title}
                    </p>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{getTimeAgo(notif.time)}</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{notif.message}</p>
                {notif.actionUrl && (
                  <a
                    href={notif.actionUrl}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium mt-2 transition-colors"
                    onClick={e => e.stopPropagation()}
                  >
                    View details
                    <ChevronDown size={12} className="-rotate-90" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bell size={28} className="text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium mb-1">No notifications</p>
            <p className="text-sm text-muted-foreground">You are all caught up. We will notify you when something important happens.</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 lg:px-6 border-t border-border bg-secondary/20">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
            <Bell size={12} />
            <span>Notifications are retained for 30 days</span>
          </div>
        </div>
      </div>
    </div>
  )
}
