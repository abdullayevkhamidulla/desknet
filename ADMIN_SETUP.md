# Admin Dashboard Setup Guide

## Overview
The DeskNet platform now includes a complete Admin Dashboard system with role-based authentication and administrative capabilities.

## Login Instructions

### Step 1: Navigate to Login Page
- Go to `/login`
- You'll see two options: **Engineer** and **Admin**

### Step 2: Select Admin Role
- Click on the **Admin** button
- You'll be presented with a password field with an eye icon for visibility toggle

### Step 3: Enter Admin Password
- Password: `desknet2026`
- Click the eye icon to show/hide the password
- Click **Sign In**

### Successful Login
- You'll be redirected to the Admin Dashboard at `/admin/dashboard`

## Admin Features

### 1. Admin Dashboard (`/admin/dashboard`)
**View and manage all registered engineers**

Features:
- **User Statistics**: View total users, CVs uploaded, and complete profiles
- **Search & Filter**: Search users by name, email, or country
- **User Information Display**:
  - Profile picture
  - Full name and email
  - Country
  - Job title
  - Profile completeness status
  - CV download button
  - Delete button

- **Refresh Button**: Click to reload the latest user data
- **Download CVs**: Click the "Download" button next to each user to download their CV
- **Delete Users**: 
  - Click "Delete" button
  - Confirm the deletion
  - User will be removed from the system

### 2. Post Job & News Page (`/admin/post-job`)
**Create and publish jobs and news articles**

#### Post a Job
- **Job Image**: Upload an image for the job listing
- **Job Title**: Enter the position title
- **Job Description**: Detailed description of the role
- **Required Skills**: Comma-separated list of required skills
- **Budget**: Optional project budget in USD
- **Project Duration**: Select from predefined durations
- All jobs are marked as "active" and visible to engineers

#### Post News
- **News Image**: Upload a featured image for the article
- **Article Title**: News headline
- **Excerpt**: Brief summary of the news
- **Full Content**: Complete article text
- **Category**: Select from:
  - Company
  - Industry
  - Technology
  - Update
  - Announcement

### 3. View News Page (`/admin/news`)
**Manage all published news articles**

Features:
- **Statistics**: View total articles and number of categories
- **Search**: Search articles by title or content
- **Filter by Category**: Click category buttons to filter articles
- **Expand Articles**: Click "View Content" to see full article text
- **Delete Articles**: Remove articles from the system with confirmation
- **Sort**: Articles are displayed newest first

## Navigation

The Admin Navbar includes three main sections:

1. **Dashboard** (Home Icon)
   - View all registered engineers
   - Manage user data
   - Download CVs

2. **Post Job & News** (Plus Icon)
   - Create new job listings
   - Publish news articles

3. **View News** (Newspaper Icon)
   - Manage published news
   - View and delete articles

## Logout

To logout as admin:
- Click the **Logout** button in the top right of the navbar
- You'll be redirected to the home page

## Data Storage

All admin data is stored in localStorage:
- `users`: Contains all registered engineers (with role: 'engineer')
- `jobs`: Contains all job listings posted by admin
- `news`: Contains all news articles posted by admin

## Security Notes

⚠️ **Important**: The current implementation stores data in localStorage, which is suitable for development/testing. For production:
- Implement proper backend database (Neon, Supabase, etc.)
- Use secure session management
- Implement proper authentication tokens
- Add role-based access control on the server side
- Encrypt sensitive data

## Testing the System

### To test as Admin:
1. Go to `/login`
2. Select "Admin"
3. Password: `desknet2026`
4. Explore the dashboard, post jobs/news, and manage users

### To test user management:
1. Register as an engineer at `/register`
2. Complete the profile setup
3. Login as admin to see the new user in the dashboard
4. Download their CV or delete the account

### To test job/news posting:
1. Login as admin
2. Go to "Post Job & News"
3. Create a job or news article
4. Articles appear in `/admin/news` for management
5. Jobs appear in `/jobs` for engineers to view
6. News appears in `/news` for all users to view

## File Structure

```
/app/admin/
├── dashboard/page.tsx        # Admin dashboard with user management
├── post-job/page.tsx         # Create jobs and news
└── news/page.tsx             # Manage published news

/components/
└── admin-navbar.tsx          # Admin navigation bar

/app/login/page.tsx           # Updated with role selection and admin login
```

## Password Reset

The admin password is hardcoded as `desknet2026`. To change it:
- Edit the login page at `/app/login/page.tsx`
- Find the line: `if (password !== 'desknet2026')`
- Change `'desknet2026'` to your desired password

## Troubleshooting

### Can't Login as Admin
- Verify password is exactly: `desknet2026`
- Check if you selected "Admin" role (not "Engineer")
- Clear browser cache/localStorage if issues persist

### Users Not Showing in Dashboard
- Click "Refresh" button to reload users
- Check if engineers have completed registration at `/register`

### Can't Delete Users
- Ensure you're logged in as admin
- Click "Delete" button and confirm the deletion
- Refresh the page to see updated list

### Images Not Uploading
- Ensure file size is under 5MB
- Use supported formats: PNG, JPG, GIF
- Check browser console for any error messages
