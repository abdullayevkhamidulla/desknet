# LocalStorage Authentication System

This project uses **localStorage** for user registration, authentication, and session management. No backend database is required.

## 🚀 Quick Start

### Registration
1. Go to `/register`
2. Fill in: First Name, Last Name, Email, Country, Password (min 6 characters)
3. Click "Create My Account"
4. You'll be automatically logged in and redirected to the dashboard

### Login
1. Go to `/login`
2. Select your role (Engineer or Admin)
3. **Engineer:** Enter email and password
4. **Admin:** Just enter password `desknet2026`
5. You'll be logged in and redirected to your dashboard

### Logout
Navigate to your account settings or use the demo page to see logout options.

## 📱 Data Storage

All data is stored in browser **localStorage**:

### `users` Array
Stores all registered user accounts:
```javascript
[
  {
    id: "user_1234567890_abc123def45",
    email: "user@example.com",
    firstName: "John",
    lastName: "Doe",
    password: "userpassword123",  // Stored as plain text
    role: "engineer",
    country: "United States",
    createdAt: "2026-02-03T10:30:45.123Z"
  }
]
```

### `currentUser` Object
Stores the currently logged-in user:
```javascript
{
  id: "user_1234567890_abc123def45",
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  role: "engineer",
  country: "United States"
}
```

### User Profile Data
Additional profile information stored separately:
```javascript
// Engineer profile
localStorage.setItem(`engineer_profile_${userId}`, JSON.stringify({
  bio: "...",
  skills: ["React", "Node.js"],
  experience_years: 5,
  hourly_rate: 75,
  portfolio_url: "..."
}))

// Engineer stats
localStorage.setItem(`engineer_stats_${userId}`, JSON.stringify({
  rating: 4.8,
  reviewCount: 12,
  projectsCompleted: 8,
  earnings: 2400,
  successRate: 95
}))

// Projects & Portfolio
localStorage.setItem(`engineer_projects_${userId}`, JSON.stringify([...]))
localStorage.setItem(`engineer_portfolio_${userId}`, JSON.stringify([...]))
```

## 🔐 Authentication Utilities

Located in `/lib/auth-utils.ts`:

### Functions Available

```typescript
// User Registration
registerUser(data: {
  email: string
  password: string
  firstName: string
  lastName: string
  country: string
}): User

// User Login
verifyLogin(email: string, password: string): User

// Session Management
setCurrentUser(user: User): void
getCurrentUser(): CurrentUser | null
clearCurrentUser(): void

// User Lookup
getUserByEmail(email: string): User | null
getUserById(id: string): User | null
getAllUsers(): User[]

// Authentication Status
isAuthenticated(): boolean
isAdmin(): boolean
isEngineer(): boolean

// User Updates
updateUser(userId: string, updates: Partial<User>): User | null

// Initialization
initializeAuthStorage(): void
```

## 🎯 Key Features

✅ **Persistent Sessions** - Users stay logged in across page reloads
✅ **Email Validation** - Prevents duplicate email registrations
✅ **Password Requirements** - Minimum 6 characters
✅ **Role-Based Access** - Engineer and Admin roles
✅ **Auto-Login** - Users are automatically logged in after registration
✅ **Secure Logout** - Clears session data safely

## 🔍 Demo & Testing

Visit `/demo` to:
- View all registered users
- Check current logged-in user
- Test logout functionality
- Verify localStorage data structure

## 📊 Data Flow

```
Register Page
    ↓
registerUser() → Validate → Store in localStorage['users']
    ↓
setCurrentUser() → Store in localStorage['currentUser']
    ↓
Redirect to Dashboard

Login Page
    ↓
verifyLogin() → Check localStorage['users']
    ↓
setCurrentUser() → Store in localStorage['currentUser']
    ↓
Redirect to Dashboard
```

## 🛡️ Security Notes

**Important:** This localStorage system is suitable for:
- Development and testing
- Client-side demonstration apps
- Learning projects

**Not recommended for:**
- Production applications with sensitive data
- Financial or healthcare applications
- Apps requiring encrypted password storage
- Enterprise deployments

For production, implement:
- Backend server with proper authentication (OAuth, JWT, etc.)
- Password hashing with bcrypt
- Secure session management
- HTTPS encryption
- Database storage (PostgreSQL, MongoDB, etc.)

## 🚨 Troubleshooting

### Users not persisting after refresh?
- Check browser localStorage is enabled
- Verify not in private/incognito mode
- Check browser console for errors

### Can't login with registered account?
- Verify email matches exactly (case-insensitive)
- Password is case-sensitive - check your caps lock
- Check `/demo` page to view all registered users

### Need to reset data?
Open browser DevTools Console and run:
```javascript
// Clear all authentication data
localStorage.removeItem('users')
localStorage.removeItem('currentUser')
console.log('Auth data cleared')
```

## 📝 Example Workflow

```javascript
// 1. Register a new user
import { registerUser, setCurrentUser } from '@/lib/auth-utils'

const newUser = registerUser({
  email: 'john@example.com',
  password: 'secure123',
  firstName: 'John',
  lastName: 'Doe',
  country: 'United States'
})

setCurrentUser(newUser)

// 2. Login existing user
import { verifyLogin, setCurrentUser } from '@/lib/auth-utils'

const user = verifyLogin('john@example.com', 'secure123')
setCurrentUser(user)

// 3. Check if logged in
import { getCurrentUser, isAuthenticated } from '@/lib/auth-utils'

if (isAuthenticated()) {
  const user = getCurrentUser()
  console.log('Welcome', user?.firstName)
}

// 4. Logout
import { clearCurrentUser } from '@/lib/auth-utils'

clearCurrentUser()
```

## 🔄 Integration with Components

All components should check authentication status:

```tsx
'use client'

import { useEffect, useState } from 'react'
import { getCurrentUser, isAuthenticated } from '@/lib/auth-utils'

export default function ProtectedComponent() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getCurrentUser())
    } else {
      // Redirect to login
      window.location.href = '/login'
    }
  }, [])

  if (!user) return null

  return <div>Welcome, {user.firstName}!</div>
}
```

## 📞 Support

For questions or issues with the authentication system, refer to:
- `/app/demo/page.tsx` - Demo page showing data structure
- `/lib/auth-utils.ts` - Authentication utilities source code
- Browser DevTools Console - Check for error messages

---

**Version:** 1.0
**Last Updated:** February 3, 2026
