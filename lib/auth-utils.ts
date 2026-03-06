// Utility functions for localStorage-based authentication

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  password: string // Stored in localStorage (in production use proper backend hashing)
  role: 'engineer' | 'admin'
  country: string
  createdAt: string
  profileSetupComplete?: boolean
  completedQuestions?: number // Must be 8 to access the site
  dateOfBirth?: string
  specialization?: string
  experience?: string
  skills?: string[]
  hourlyRate?: string
  halfDayRate?: string
  fullDayRate?: string
  languages?: { language: string; level: string }[]
  cv?: string
  profilePicture?: string
}

export interface CurrentUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'engineer' | 'admin'
  country: string
  profileSetupComplete?: boolean
  completedQuestions?: number
}

/**
 * Generate a unique ID for new users
 */
export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Get all registered users from localStorage
 */
export const getAllUsers = (): User[] => {
  try {
    const users = localStorage.getItem('users')
    return users ? JSON.parse(users) : []
  } catch (error) {
    console.error('[v0] Error reading users from localStorage:', error)
    return []
  }
}

/**
 * Find a user by email
 */
export const getUserByEmail = (email: string): User | null => {
  const users = getAllUsers()
  return users.find((u) => u.email === email.toLowerCase()) || null
}

/**
 * Find a user by ID
 */
export const getUserById = (id: string): User | null => {
  const users = getAllUsers()
  return users.find((u) => u.id === id) || null
}

/**
 * Register a new user
 */
export const registerUser = (data: {
  email: string
  password: string
  firstName: string
  lastName: string
  country: string
}): User | null => {
  // Check if email already exists
  if (getUserByEmail(data.email)) {
    throw new Error('Email already registered')
  }

  const newUser: User = {
    id: generateUserId(),
    email: data.email.toLowerCase(),
    password: data.password, // In production, hash this with bcrypt
    firstName: data.firstName,
    lastName: data.lastName,
    role: 'engineer',
    country: data.country,
    createdAt: new Date().toISOString(),
  }

  // Add user to users list
  const users = getAllUsers()
  users.push(newUser)
  localStorage.setItem('users', JSON.stringify(users))

  console.log('[v0] User registered successfully:', newUser.id)
  return newUser
}

/**
 * Verify user login credentials
 */
export const verifyLogin = (email: string, password: string): User | null => {
  const user = getUserByEmail(email)
  if (!user) {
    throw new Error('Email not found. Please register first.')
  }

  if (user.password !== password) {
    throw new Error('Invalid password. Please try again.')
  }

  return user
}

/**
 * Set the current logged-in user
 */
export const setCurrentUser = (user: User): void => {
  const currentUser: CurrentUser = {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    country: user.country,
    profileSetupComplete: user.profileSetupComplete || false,
    completedQuestions: user.completedQuestions || 0,
  }
  localStorage.setItem('currentUser', JSON.stringify(currentUser))
}

/**
 * Get the current logged-in user
 */
export const getCurrentUser = (): CurrentUser | null => {
  try {
    const currentUser = localStorage.getItem('currentUser')
    return currentUser ? JSON.parse(currentUser) : null
  } catch (error) {
    console.error('[v0] Error reading currentUser from localStorage:', error)
    return null
  }
}

/**
 * Clear the current user (logout)
 */
export const clearCurrentUser = (): void => {
  localStorage.removeItem('currentUser')
  console.log('[v0] User logged out')
}

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null
}

/**
 * Check if user is admin
 */
export const isAdmin = (): boolean => {
  const user = getCurrentUser()
  return user?.role === 'admin'
}

/**
 * Check if user is engineer
 */
export const isEngineer = (): boolean => {
  const user = getCurrentUser()
  return user?.role === 'engineer'
}

/**
 * Update user data in localStorage
 */
export const updateUser = (userId: string, updates: Partial<User>): User | null => {
  const users = getAllUsers()
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex === -1) {
    throw new Error('User not found')
  }

  const updatedUser = { ...users[userIndex], ...updates }
  users[userIndex] = updatedUser
  localStorage.setItem('users', JSON.stringify(users))

  // Also update currentUser if it's the logged-in user
  const currentUser = getCurrentUser()
  if (currentUser?.id === userId) {
    setCurrentUser(updatedUser)
  }

  console.log('[v0] User updated:', userId)
  return updatedUser
}

/**
 * Initialize localStorage with demo data if empty
 */
export const initializeAuthStorage = (): void => {
  try {
    const users = localStorage.getItem('users')
    if (!users) {
      localStorage.setItem('users', JSON.stringify([]))
      console.log('[v0] Initialized empty users array in localStorage')
    }
  } catch (error) {
    console.error('[v0] Error initializing auth storage:', error)
  }
}

/**
 * Check if user has completed all 8 profile setup questions
 * Required questions: dateOfBirth, specialization, experience, skills, rates, languages, cv, profilePicture
 */
export const hasCompletedProfileSetup = (user?: User | null): boolean => {
  if (!user) {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) return false
    user = JSON.parse(currentUser)
  }
  
  // Admin users don't need profile setup
  if (user?.role === 'admin') return true
  
  // Check if profileSetupComplete flag is set
  if (user?.profileSetupComplete === true) return true
  
  // Check if all 8 questions are completed
  const completedCount = user?.completedQuestions || 0
  return completedCount >= 8
}

/**
 * Get the number of completed profile questions
 */
export const getCompletedQuestionsCount = (user?: User | null): number => {
  if (!user) {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) return 0
    user = JSON.parse(currentUser)
  }
  
  if (!user) return 0
  
  let count = 0
  
  // Question 1: Date of Birth
  if (user.dateOfBirth) count++
  
  // Question 2: Specialization
  if (user.specialization) count++
  
  // Question 3: Experience
  if (user.experience) count++
  
  // Question 4: Skills
  if (user.skills && user.skills.length > 0) count++
  
  // Question 5: Rates
  if (user.hourlyRate && user.halfDayRate && user.fullDayRate) count++
  
  // Question 6: Languages
  if (user.languages && user.languages.length > 0) count++
  
  // Question 7: CV
  if (user.cv) count++
  
  // Question 8: Profile Picture
  if (user.profilePicture) count++
  
  return count
}

/**
 * Redirect to profile setup if not completed
 * Returns true if redirecting, false if profile is complete
 */
export const enforceProfileSetup = (): boolean => {
  const currentUser = getCurrentUser()
  
  if (!currentUser) {
    // Not logged in, redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
    return true
  }
  
  // Admin users skip profile setup
  if (currentUser.role === 'admin') return false
  
  // Get full user data from storage
  const users = getAllUsers()
  const fullUser = users.find(u => u.id === currentUser.id)
  
  if (!hasCompletedProfileSetup(fullUser)) {
    // Profile setup not complete, redirect
    if (typeof window !== 'undefined') {
      window.location.href = '/profile-setup'
    }
    return true
  }
  
  return false
}
