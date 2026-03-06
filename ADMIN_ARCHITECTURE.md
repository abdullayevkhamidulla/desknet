# Admin System Architecture

## Overview
The Admin Dashboard is a role-based administration interface that allows admins to:
- View and manage all registered engineers
- Post job listings with images
- Publish news articles with images
- Download engineer CVs
- Delete user accounts

## Authentication Flow

```
Login Page (/login)
    ↓
Role Selection (Engineer / Admin)
    ↓
If Admin:
    → Password verification (desknet2026)
    → Set currentUser to admin role
    → Redirect to /admin/dashboard
    
If Engineer:
    → Email + Password verification
    → Load from users database
    → Redirect to /dashboard
```

## Data Models

### Admin User Object
```typescript
{
  id: 'admin-1',
  email: 'admin@desknet.com',
  firstName: 'Admin',
  lastName: 'User',
  role: 'admin',
  country: ''
}
```

### Engineer User Object
```typescript
{
  id: string (UUID),
  email: string,
  password: string (hashed in production),
  firstName: string,
  lastName: string,
  role: 'engineer',
  country: string,
  profilePicture?: string (base64),
  title?: string,
  skills?: string,
  experience?: string,
  bio?: string,
  cvFile?: string (base64 or file path)
}
```

### Job Object
```typescript
{
  id: string (timestamp),
  recruiterId: 'admin-1',
  recruiterName: 'Admin',
  title: string,
  description: string,
  budget: number | null,
  skills: string[],
  duration: string,
  status: 'active',
  createdAt: ISO string,
  jobImage?: string (base64)
}
```

### News Object
```typescript
{
  id: string (timestamp),
  authorId: 'admin-1',
  authorName: 'Admin',
  title: string,
  excerpt: string,
  content: string,
  category: 'Company' | 'Industry' | 'Technology' | 'Update' | 'Announcement',
  createdAt: ISO string,
  newsImage?: string (base64)
}
```

## Component Hierarchy

```
AdminNavbar (components/admin-navbar.tsx)
├── Home link → /admin/dashboard
├── Post Job & News link → /admin/post-job
└── News link → /admin/news

Admin Dashboard (app/admin/dashboard/page.tsx)
├── User statistics cards
├── Search and filter bar
└── User management table
    ├── Profile picture
    ├── Name and email
    ├── Country and title
    ├── Profile status
    ├── Download CV button
    └── Delete button

Post Job & News (app/admin/post-job/page.tsx)
├── Tab selector (Job / News)
├── Job Form
│   ├── Image uploader
│   ├── Title input
│   ├── Description textarea
│   ├── Skills input
│   ├── Budget input
│   └── Duration selector
└── News Form
    ├── Image uploader
    ├── Title input
    ├── Excerpt textarea
    ├── Content textarea
    └── Category selector

News Management (app/admin/news/page.tsx)
├── Statistics cards
├── Search and category filter
└── News list
    ├── News card with image
    ├── Title and excerpt
    ├── View content button
    └── Delete button
```

## Data Flow Diagrams

### Login Flow
```
User clicks "Admin" on login page
    ↓
Enter password (desknet2026)
    ↓
Click "Sign In"
    ↓
validateAdminPassword()
    ↓
localStorage.setItem('currentUser', adminObject)
    ↓
Redirect to /admin/dashboard
    ↓
AdminDashboard checks currentUser.role === 'admin'
    ↓
Load users from localStorage
    ↓
Render dashboard
```

### User Management Flow
```
Admin Dashboard loads
    ↓
loadUsers() reads from localStorage['users']
    ↓
Filter users by role === 'engineer'
    ↓
Display in table format
    
Admin clicks "Refresh"
    ↓
Reload users from localStorage
    ↓
Update table
    
Admin clicks "Delete"
    ↓
Show confirmation dialog
    ↓
Remove from localStorage['users']
    ↓
Update UI
    
Admin clicks "Download CV"
    ↓
Create blob from user.cvFile
    ↓
Trigger browser download
```

### Job Posting Flow
```
Admin fills job form
    ↓
Optionally upload image → Convert to base64
    ↓
Click "Post Job"
    ↓
Create Job object with all details
    ↓
Add to localStorage['jobs'] array
    ↓
Clear form and show success message
    ↓
Job appears in:
  - /jobs page for engineers
  - /admin/post-job sidebar
```

### News Posting Flow
```
Admin fills news form
    ↓
Optionally upload image → Convert to base64
    ↓
Click "Post News"
    ↓
Create News object with all details
    ↓
Add to localStorage['news'] array
    ↓
Clear form and show success message
    ↓
News appears in:
  - /news page for all users
  - /admin/news for management
```

## Protected Routes

All admin routes check:
1. `localStorage.getItem('currentUser')` exists
2. Parsed user object has `role === 'admin'`
3. If not admin, redirect to `/dashboard` or `/login`

```typescript
useEffect(() => {
  const checkAuth = () => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) {
      router.push('/login')
      return
    }

    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    setLoading(false)
  }

  checkAuth()
}, [router])
```

## File Operations

### Image Upload
- Uses `FileReader.readAsDataURL()` to convert image to base64
- Stored in localStorage as part of job/news object
- Displayed using `<img src={base64String} />`

### CV Download
- Retrieved from `user.cvFile`
- Created as blob using `document.createElement('a')`
- Triggered as download via `click()`

### Data Storage
- All data persisted in `localStorage`
- Keys: `users`, `jobs`, `news`, `currentUser`
- JSON serialized/deserialized on read/write

## State Management

Each page uses local `useState` hooks:

**AdminDashboard**
- `users`: User[]
- `loading`: boolean
- `refreshing`: boolean
- `searchTerm`: string
- `deleteConfirm`: string | null

**AdminPostJob**
- `loading`: boolean
- `submitting`: boolean
- `successMessage`: string
- `activeTab`: 'job' | 'news'
- `jobFormData`: object
- `newsFormData`: object
- `jobImagePreview`: string | null
- `newsImagePreview`: string | null

**AdminNews**
- `news`: NewsData[]
- `loading`: boolean
- `searchTerm`: string
- `filterCategory`: string
- `deleteConfirm`: string | null
- `expandedNews`: string | null

## Feature Comparison: Admin vs Engineer

| Feature | Admin | Engineer |
|---------|-------|----------|
| View users | ✅ Yes | ❌ No |
| Delete users | ✅ Yes | ❌ No |
| Download CVs | ✅ Yes | Only own |
| Post jobs | ✅ Yes | ❌ No |
| Post news | ✅ Yes | ❌ No |
| Manage news | ✅ Yes | ❌ No |
| View profile | ❌ No | ✅ Yes |
| Apply for jobs | ❌ No | ✅ Yes |

## Security Considerations for Production

### Current Limitations (Development Only)
- Password stored in client-side code
- Data stored in localStorage (lost on clear)
- No encryption
- No audit logging
- No rate limiting

### Production Requirements
1. **Backend Authentication**
   - Move password verification to backend
   - Use JWT tokens or sessions
   - Implement refresh tokens

2. **Database**
   - Replace localStorage with Neon/Supabase
   - Use proper data encryption
   - Implement transaction support

3. **Authorization**
   - Server-side role verification
   - Implement fine-grained permissions
   - Audit logging for admin actions

4. **Data Protection**
   - Encrypt sensitive data
   - Implement GDPR compliance
   - Secure CV storage (encrypted, virus scanned)

5. **API Security**
   - Rate limiting
   - CORS configuration
   - Input validation
   - SQL injection prevention

## Future Enhancements

1. **Analytics Dashboard**
   - User registration trends
   - Job posting statistics
   - Platform engagement metrics

2. **Advanced User Management**
   - User suspension
   - Email verification status
   - Account activity logs
   - Bulk operations

3. **Content Management**
   - Draft/publish workflow for news
   - Article comments/moderation
   - Content scheduling

4. **Reporting**
   - User activity reports
   - Job market analytics
   - Revenue analytics (if applicable)

5. **Integration**
   - Email notifications
   - Webhook support
   - API for partners

## Testing Checklist

- [ ] Admin can login with correct password
- [ ] Admin cannot login with wrong password
- [ ] Admin can view all registered engineers
- [ ] Admin can search and filter users
- [ ] Admin can download user CVs
- [ ] Admin can delete users
- [ ] Admin can post jobs with images
- [ ] Admin can post news with images
- [ ] Admin can view and filter news articles
- [ ] Admin can delete news articles
- [ ] Posted jobs appear in /jobs for engineers
- [ ] Posted news appears in /news for all users
- [ ] Logout redirects to home page
- [ ] Unauthorized users cannot access /admin routes
