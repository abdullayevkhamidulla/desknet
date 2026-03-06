# Admin Dashboard - Visual Guide

## Login Page Flow

```
┌─────────────────────────────────────────────┐
│          DeskNet Login Page                 │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │         Role Selection              │   │
│  ├─────────────────────────────────────┤   │
│  │                                     │   │
│  │  [Engineer]  [Admin] ← Click this   │   │
│  │                                     │   │
│  └─────────────────────────────────────┘   │
│                    ↓                       │
│  ┌─────────────────────────────────────┐   │
│  │    Admin Password Field             │   │
│  ├─────────────────────────────────────┤   │
│  │                                     │   │
│  │  Password: [••••••••] [👁️ show]     │   │
│  │                                     │   │
│  │  desknet2026 ← Enter this password  │   │
│  │                                     │   │
│  │            [Sign In]                │   │
│  │                                     │   │
│  └─────────────────────────────────────┘   │
│                    ↓                       │
│  ✅ Login Successful!                     │
│  → Redirected to /admin/dashboard         │
│                                             │
└─────────────────────────────────────────────┘
```

---

## Admin Dashboard Layout

```
╔═══════════════════════════════════════════════════════════════╗
║  🏠 DESK&NET  │  Dashboard  Post Job & News  View News  🚪    ║
╚═══════════════════════════════════════════════════════════════╝

┌───────────────────────────────────────────────────────────────┐
│                   Admin Dashboard                             │
│  Manage all registered engineers and monitor platform activity│
└───────────────────────────────────────────────────────────────┘

┌─────────────┐  ┌──────────────┐  ┌────────────────┐
│  👥 Users   │  │  📄 CVs      │  │  ✅ Complete   │
│   25        │  │   18         │  │   12           │
└─────────────┘  └──────────────┘  └────────────────┘

┌───────────────────────────────────────────────────────────────┐
│ Search: [Search by name, email, country]  [🔄 Refresh]       │
└───────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│ NAME              EMAIL                    CV      DELETE     │
├───────────────────────────────────────────────────────────────┤
│ 👤 John Smith    │ john@email.com         │ [📥]   │ [🗑️]   │
│ 👤 Sarah Jones   │ sarah@email.com        │ [📥]   │ [🗑️]   │
│ 👤 Mike Johnson  │ mike@email.com         │ [—]    │ [🗑️]   │
│ 👤 Lisa Chen     │ lisa@email.com         │ [📥]   │ [🗑️]   │
│  ...more users                                              │
└───────────────────────────────────────────────────────────────┘
```

---

## Post Job & News Page

```
┌───────────────────────────────────────────────────────────────┐
│                   Post Content                                │
│     Create and manage job postings and news articles          │
└───────────────────────────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────┐
│ [Post a Job] ←   │  │ [Post News]      │
└──────────────────┘  └──────────────────┘
       Active              (Tab 2)

┌───────────────────────────────────────────────────────────────┐
│                   Create Job Listing                          │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  Job Image:                                                  │
│  ┌─────────────────────────────────────────┐                │
│  │ [🖼️ Click to upload image or drag]     │                │
│  │     PNG, JPG, GIF up to 5MB              │                │
│  └─────────────────────────────────────────┘                │
│                                                               │
│  Job Title: [_________________________________]              │
│  Description: [_________________________]                     │
│  Required Skills: [React, Node.js, ...]                      │
│  Budget: [$________]  Duration: [Select ▼]                  │
│                                                               │
│                        [Post Job]                            │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## News Management Page

```
┌───────────────────────────────────────────────────────────────┐
│                   Manage News                                 │
│     View and manage all published news articles               │
└───────────────────────────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────┐
│ 📰 Articles      │  │ 🏷️ Categories    │
│   42             │  │  5               │
└──────────────────┘  └──────────────────┘

Search: [Search articles...] [Company] [Industry] [Tech] [...]

┌───────────────────────────────────────────────────────────────┐
│ 📷 [NEWS IMAGE]                                               │
│ 🏷️ Company  📅 Jan 20, 2026                                  │
│                                                               │
│ Title: DeskNet Launches New Feature                           │
│ Excerpt: We're excited to announce...                         │
│                                                               │
│ [View Content]  [Delete]                                     │
└───────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│ 📷 [NEWS IMAGE]                                               │
│ 🏷️ Industry  📅 Jan 18, 2026                                 │
│                                                               │
│ Title: Cloud Skills Demand Surges 67%                         │
│ Excerpt: AWS and Azure expertise...                           │
│                                                               │
│ [View Content]  [Delete]                                     │
└───────────────────────────────────────────────────────────────┘
```

---

## Admin Navigation Bar

```
┌─────────────────────────────────────────────────────────────┐
│  🎁 DESK&NET │  🏠 Dashboard  ➕ Post  📰 News  [🚪 Logout] │
└─────────────────────────────────────────────────────────────┘
   Logo          Active link will be highlighted in red
```

---

## User Management Workflow

```
START
  │
  └─→ Visit /admin/dashboard
       │
       └─→ View all engineers in table
            │
            ├─→ [Option 1] Search Users
            │   └─→ Type name/email/country
            │       └─→ Results filter automatically
            │
            ├─→ [Option 2] Download CV
            │   └─→ Click [📥] button
            │       └─→ PDF downloads to computer
            │
            ├─→ [Option 3] Delete User
            │   └─→ Click [🗑️] button
            │       └─→ Confirm deletion
            │           └─→ User removed from system
            │
            └─→ [Option 4] Refresh
                └─→ Click [🔄] button
                    └─→ Load latest user data
```

---

## Job Posting Workflow

```
START
  │
  └─→ Visit /admin/post-job
       │
       └─→ Select "Post a Job" tab
            │
            ├─→ Upload Job Image (optional)
            │   ├─→ Click upload area
            │   ├─→ Select image file
            │   └─→ Preview appears
            │
            ├─→ Enter Job Title
            │   └─→ "Senior React Developer"
            │
            ├─→ Enter Job Description
            │   └─→ Full job details
            │
            ├─→ Enter Required Skills
            │   └─→ "React, TypeScript, Node.js" (comma-separated)
            │
            ├─→ Enter Budget (optional)
            │   └─→ "$5000"
            │
            ├─→ Select Duration
            │   └─→ "1-2 weeks", "1 month", etc.
            │
            └─→ Click "Post Job"
                │
                ├─→ ✅ Success message appears
                │
                └─→ Job visible on /jobs page
```

---

## News Posting Workflow

```
START
  │
  └─→ Visit /admin/post-job
       │
       └─→ Select "Post News" tab
            │
            ├─→ Upload News Image (optional)
            │   ├─→ Click upload area
            │   ├─→ Select image file
            │   └─→ Preview appears
            │
            ├─→ Enter Article Title
            │   └─→ "DeskNet Raises Series A"
            │
            ├─→ Enter Excerpt
            │   └─→ One-line summary
            │
            ├─→ Enter Full Content
            │   └─→ Complete article text
            │
            ├─→ Select Category
            │   └─→ Company, Industry, Technology, Update, Announcement
            │
            └─→ Click "Post News"
                │
                ├─→ ✅ Success message appears
                │
                └─→ Article visible on /news page
```

---

## Data Flow Diagram

```
                    localStorage
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
    ['users']       ['jobs']        ['news']
        │               │               │
        │               │               │
        ▼               ▼               ▼
   /admin/       /jobs page         /news page
  dashboard      (engineers)        (all users)
   (admin)       view & apply    view & read
   manages                        
   • View all                    
   • Search                      
   • Download CVs              
   • Delete users              
        │               │               │
        └───────────────┴───────────────┘
                │
        ┌───────▼────────┐
        │ Admin creates: │
        │ • Jobs        │
        │ • News        │
        │ • Users (manage)|
        │ • Updates DB   │
        └────────────────┘
```

---

## Page Hierarchy

```
Login (/login)
  │
  └─→ Admin Role Selected
       │
       ├─→ Password Check (desknet2026) ✓
       │
       └─→ Admin Dashboard (/admin)
            │
            ├─→ /admin/dashboard
            │   └─→ View & manage users
            │
            ├─→ /admin/post-job
            │   ├─→ Post new jobs
            │   └─→ Post new news
            │
            └─→ /admin/news
                └─→ Manage published news
```

---

## User Experience Journey

### First Time Admin
```
1. 🔗 Go to /login
2. 👆 Click "Admin" button
3. 🔐 Enter password (desknet2026)
4. ✨ See Admin Dashboard with all users
5. 🎯 Start managing: delete, download, search
6. 📝 Post your first job
7. 📰 Post your first news article
8. 🎉 Complete!
```

### Daily Admin Tasks
```
Morning:
  1. ✅ Login to /admin/dashboard
  2. 👀 Check for new engineer signups (click Refresh)
  3. 📥 Download interesting CVs
  
Afternoon:
  1. ✒️ Post new job listing at /admin/post-job
  2. 📰 Share company news
  
Evening:
  1. 📊 Review all users on dashboard
  2. 🗑️ Delete spam accounts if needed
  3. 🚪 Logout
```

---

## Status Indicators

### User Profile Status
```
✅ Complete Profile
   ├─ Has job title
   ├─ Has skills
   └─ Has bio

❌ Incomplete Profile
   └─ Missing some fields
```

### Job Status
```
🟢 Active
   └─ Listed on /jobs page
   └─ Engineers can apply

🔴 Closed
   └─ Not accepting applications
```

### News Status
```
📰 Published
   └─ Visible on /news page

🚫 Deleted
   └─ Removed from system
```

---

## Mobile-Friendly Design

```
Tablet/iPad View:
┌─────────────────┐
│ 🏠 Dashboard   │
│ ➕ Post Job     │
│ 📰 News        │
│ 🚪 Logout      │
└─────────────────┘

Desktop View:
┌──────────────────────────────────────────┐
│ 🏠 Dashboard | ➕ Post | 📰 News 🚪      │
└──────────────────────────────────────────┘
```

---

## Color Coding

```
Red (#DC2626)     - Primary action, delete, admin
Blue (#2563EB)    - Secondary action, news, information  
Green (#10B981)   - Success, complete, confirmed
Yellow (#F59E0B)  - Warning, attention needed
Gray (#6B7280)    - Disabled, secondary, neutral
```

---

## Icons Used

```
🏠 Dashboard (home)
➕ Add/Post (plus)
📰 News (newspaper)
👤 User (person)
👁️ Show (eye)
🔄 Refresh (sync)
📥 Download (download)
🗑️ Delete (trash)
🚪 Logout (door)
✅ Checkmark (complete)
❌ X mark (incomplete)
🔐 Lock (security)
📊 Statistics
🔍 Search
🏷️ Tag/Category
📅 Date
```

---

**This visual guide makes it easy to understand the admin dashboard structure and workflows at a glance!**
