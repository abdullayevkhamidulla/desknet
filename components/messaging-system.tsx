'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Send, Paperclip, FileText, Download, Search, Users, Check, CheckCheck, ArrowLeft } from 'lucide-react'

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

interface MessagingSystemProps {
  currentUserId: string
  currentUserName: string
  onClose?: () => void
  initialRecipientId?: string
  initialRecipientName?: string
  showUserSearch?: boolean
  isAdmin?: boolean
}

export default function MessagingSystem({
  currentUserId,
  currentUserName,
  onClose,
  initialRecipientId,
  initialRecipientName,
  showUserSearch = false,
  isAdmin = false,
}: MessagingSystemProps) {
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

  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const initializedRef = useRef(false)
  const shouldScrollRef = useRef(true)

  // Validate UUID to prevent passing non-UUID IDs (like "admin-1") to the database
  const isValidUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)

  // Load conversations from API
  const loadConversations = useCallback(async () => {
    if (!isValidUUID(currentUserId)) {
      setLoading(false)
      return
    }
    try {
      const response = await fetch(`/api/messages/conversations?userId=${currentUserId}`)
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])

        // Handle initial recipient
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
              is_online: false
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

  // Load messages for selected conversation
  const loadMessages = useCallback(async (partnerId: string) => {
    if (!isValidUUID(currentUserId) || !isValidUUID(partnerId)) return
    setMessagesLoading(true)
    try {
      const response = await fetch(`/api/messages?userId=${currentUserId}&conversationWith=${partnerId}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
        shouldScrollRef.current = true

        // Mark messages as read
        const unreadIds = (data.messages || [])
          .filter((m: Message) => m.receiver_id === currentUserId && !m.is_read)
          .map((m: Message) => m.id)

        if (unreadIds.length > 0) {
          await fetch('/api/messages', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messageIds: unreadIds, readBy: currentUserId })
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

  // Load all users for new conversation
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

  // Update online status
  const updateOnlineStatus = useCallback(async (isOnline: boolean) => {
    if (!isValidUUID(currentUserId)) return
    try {
      await fetch('/api/users/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, isOnline })
      })
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }, [currentUserId])

  useEffect(() => {
    loadConversations()
    if (showUserSearch || isAdmin) {
      loadAllUsers()
    }

    updateOnlineStatus(true)

    const interval = setInterval(() => {
      loadConversations()
      if (selectedConversation) {
        loadMessages(selectedConversation)
      }
    }, 5000)

    return () => {
      clearInterval(interval)
      updateOnlineStatus(false)
    }
  }, [])

  // Load messages when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation)
      const userInfo = conversations.find(c => c.partner_id === selectedConversation)
      if (userInfo) {
        setSelectedUserInfo(userInfo)
      }
    }
  }, [selectedConversation])

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (shouldScrollRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
      shouldScrollRef.current = false
    }
  }, [messages])

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100
      shouldScrollRef.current = isAtBottom
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const newAttachment: Attachment = {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: event.target?.result as string,
          size: file.size,
        }
        setAttachments((prev) => [...prev, newAttachment])
      }
      reader.readAsDataURL(file)
    })

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (attachmentId: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId))
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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
          attachments: attachments.length > 0 ? attachments : undefined
        })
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
      is_online: false
    }

    if (!conversations.some(c => c.partner_id === user.id)) {
      setConversations(prev => [newConv, ...prev])
    }

    setSelectedConversation(user.id)
    setSelectedUserInfo(newConv)
    setShowNewConversation(false)
    setIsMobileViewingChat(true)
  }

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

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatLastSeen = (timestamp?: string) => {
    if (!timestamp) return 'Offline'
    const now = new Date()
    const then = new Date(timestamp)
    const diffMs = now.getTime() - then.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'last seen just now'
    if (diffMins < 60) return `last seen ${diffMins}m ago`
    if (diffMins < 1440) return `last seen ${Math.floor(diffMins / 60)}h ago`
    return `last seen ${then.toLocaleDateString()}`
  }

  const filteredConversations = conversations.filter((c) =>
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredUsers = allUsers.filter((u) => {
    const name = `${u.first_name || u.firstName || ''} ${u.last_name || u.lastName || ''}`.toLowerCase()
    return name.includes(searchQuery.toLowerCase()) || (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  })

  const handleBackToList = () => {
    setIsMobileViewingChat(false)
    setSelectedConversation(null)
  }

  return (
    <div className="flex h-full bg-[#f9fafb] overflow-hidden rounded-lg shadow-sm border border-slate-200">
      {/* Conversations List */}
      <div className={`${isMobileViewingChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 border-r border-slate-200 flex-col bg-white`}>
        {/* Header */}
        <div className="p-4 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-900">Chats</h2>
            {(showUserSearch || isAdmin) && (
              <button
                onClick={() => setShowNewConversation(!showNewConversation)}
                className={`p-2 rounded-full transition-colors ${showNewConversation ? 'bg-sky-100 text-sky-600' : 'hover:bg-slate-100 text-slate-600'}`}
                title="New conversation"
              >
                <Users size={20} />
              </button>
            )}
          </div>

          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-0 rounded-full focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
            />
          </div>
        </div>

        {/* New Conversation Panel */}
        {showNewConversation && (
          <div className="bg-white border-b border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Start New Chat</h3>
            <div className="max-h-60 overflow-y-auto space-y-1">
              {filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => startNewConversation(user)}
                  className="w-full p-3 text-left hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-3"
                >
                  <div className="relative">
                    {user.profile_picture || user.profilePicture ? (
                      <img
                        src={user.profile_picture || user.profilePicture}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-semibold">
                        {(user.first_name || user.firstName || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {user.first_name || user.firstName || ''} {user.last_name || user.lastName || ''}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </button>
              ))}
              {filteredUsers.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">No users found</p>
              )}
            </div>
          </div>
        )}

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users size={24} className="text-slate-400" />
              </div>
              <p className="text-slate-600 text-sm">
                {conversations.length === 0 ? 'No conversations yet' : 'No results found'}
              </p>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <button
                key={conv.partner_id}
                onClick={() => {
                  setSelectedConversation(conv.partner_id)
                  setSelectedUserInfo(conv)
                  setIsMobileViewingChat(true)
                  shouldScrollRef.current = true
                }}
                className={`w-full px-4 py-3 text-left hover:bg-white transition-colors flex items-center gap-3 ${
                  selectedConversation === conv.partner_id ? 'bg-white border-l-3 border-l-sky-500' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  {conv.profile_picture ? (
                    <img src={conv.profile_picture || "/placeholder.svg"} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-semibold text-lg">
                      {conv.first_name?.charAt(0).toUpperCase() || '?'}
                    </div>
                  )}
                  {conv.is_online && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-slate-50" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="font-semibold text-slate-900 truncate">
                      {conv.first_name} {conv.last_name}
                    </p>
                    <span className="text-xs text-slate-500 flex-shrink-0 ml-2">
                      {conv.last_message_time ? getTimeAgo(conv.last_message_time) : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 truncate pr-2">
                      {conv.last_message || 'No messages yet'}
                    </p>
                    {conv.unread_count > 0 && (
                      <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-sky-500 rounded-full">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`${isMobileViewingChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-[#f9fafb]`}>
        {selectedConversation && selectedUserInfo ? (
          <>
            {/* Chat Header */}
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center gap-3 shadow-sm">
              <button
                onClick={handleBackToList}
                className="md:hidden p-1 -ml-1 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ArrowLeft size={24} className="text-slate-600" />
              </button>

              <div className="relative flex-shrink-0">
                {selectedUserInfo.profile_picture ? (
                  <img src={selectedUserInfo.profile_picture || "/placeholder.svg"} alt="" className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center text-white font-semibold">
                    {selectedUserInfo.first_name?.charAt(0).toUpperCase() || '?'}
                  </div>
                )}
                {selectedUserInfo.is_online && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 truncate">
                  {selectedUserInfo.first_name} {selectedUserInfo.last_name}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedUserInfo.is_online ? (
                    <span className="text-green-600">online</span>
                  ) : (
                    formatLastSeen(selectedUserInfo.last_seen)
                  )}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-4 space-y-3"
            >
              {messagesLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">No messages yet</p>
                  <p className="text-sm text-slate-400 mt-1">Send a message to start the conversation</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isMine = message.sender_id === currentUserId
                  return (
                    <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                          isMine
                            ? 'bg-sky-500 text-white rounded-br-md'
                            : 'bg-white text-slate-900 rounded-bl-md shadow-sm'
                        }`}
                      >
                        {message.content && (
                          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                        )}

                        {/* Attachments */}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {message.attachments.map((att) => (
                              <div key={att.id}>
                                {att.type === 'image' ? (
                                  <a href={att.url} target="_blank" rel="noopener noreferrer">
                                    <img
                                      src={att.url || '/placeholder.svg'}
                                      alt={att.name}
                                      className="max-w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                    />
                                  </a>
                                ) : (
                                  <a
                                    href={att.url}
                                    download={att.name}
                                    className={`flex items-center gap-2 p-2 rounded-lg ${
                                      isMine ? 'bg-sky-400/30 hover:bg-sky-400/50' : 'bg-slate-100 hover:bg-slate-200'
                                    } transition-colors`}
                                  >
                                    <FileText size={16} />
                                    <span className="text-xs truncate flex-1">{att.name}</span>
                                    <Download size={14} />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Time and read status */}
                        <div className={`flex items-center justify-end gap-1 mt-1 ${isMine ? 'text-sky-100' : 'text-slate-400'}`}>
                          <span className="text-xs">{formatMessageTime(message.created_at)}</span>
                          {isMine && (
                            message.is_read ? (
                              <CheckCheck size={14} className="text-sky-200" />
                            ) : (
                              <Check size={14} />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
              {/* Attachment Preview */}
              {attachments.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div key={att.id} className="relative group bg-slate-100 rounded-lg p-2 flex items-center gap-2">
                      {att.type === 'image' ? (
                        <img src={att.url || '/placeholder.svg'} alt={att.name} className="w-12 h-12 object-cover rounded" />
                      ) : (
                        <div className="w-12 h-12 bg-slate-200 rounded flex items-center justify-center">
                          <FileText size={20} className="text-slate-500" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-700 truncate max-w-[100px]">{att.name}</p>
                        <p className="text-xs text-slate-500">{formatFileSize(att.size)}</p>
                      </div>
                      <button
                        onClick={() => removeAttachment(att.id)}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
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
                  accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors flex-shrink-0"
                  title="Attach files"
                >
                  <Paperclip size={22} />
                </button>
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 bg-slate-100 border-0 rounded-full focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim() && attachments.length === 0}
                  className="p-2.5 bg-sky-500 text-white rounded-full hover:bg-sky-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">Select a conversation</h3>
              <p className="text-slate-500">Choose a chat or start a new conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
