# Supabase Data Storage Setup Guide

This guide walks you through setting up Supabase for the DeskNet application.

## Prerequisites

- Supabase account (free tier available at supabase.com)
- Next.js 16 project set up

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in project details:
   - Name: `desknet` (or your preference)
   - Database Password: Generate a strong password
   - Region: Choose closest to your users
4. Click "Create new project"
5. Wait for project to initialize (2-3 minutes)

## Step 2: Get Your Credentials

1. Go to Project Settings → API
2. Copy these values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon Public Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. In v0, go to "Vars" in the left sidebar
4. Add these environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

## Step 3: Create Database Schema

1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Copy the entire contents of `/scripts/001_create_core_tables.sql`
4. Paste into the SQL editor
5. Click "Run"
6. Wait for success message

## Step 4: Create Profile Trigger

1. In SQL Editor, click "New Query"
2. Copy the entire contents of `/scripts/002_create_profile_trigger.sql`
3. Paste into the SQL editor
4. Click "Run"

## Step 5: Verify Setup

1. Go to Supabase Dashboard → Table Editor
2. You should see these tables:
   - `profiles`
   - `engineer_profiles`
   - `jobs`
   - `job_applications`
   - `messages`
   - `announcements`

## Database Schema Overview

### Profiles Table
- Core user information
- Linked to auth.users via UUID primary key
- Stores role (engineer/recruiter/admin)

### Engineer Profiles Table
- Extended profile for engineers only
- Skills, experience, portfolio URL
- Linked to profiles table

### Jobs Table
- Job listings created by recruiters
- Includes budget, required skills, job type
- Status tracking (open/in_progress/closed)

### Job Applications Table
- Applications from engineers to jobs
- Cover letter storage
- Status tracking (pending/accepted/rejected/withdrawn)

### Messages Table
- Direct messaging between users
- Linked to job applications (optional)
- Read status tracking

### Announcements Table
- News and platform updates
- Can be published or draft
- Author tracking

## Using the Database in Code

### Client-Side (Browser)

```tsx
import { getJobs, createJob, getUserProfile } from '@/lib/db-utils'

// Get all open jobs
const jobs = await getJobs({ status: 'open' })

// Create a new job
const newJob = await createJob(recruiterId, {
  title: 'Senior React Developer',
  description: 'We are looking...',
  budget_min: 5000,
  budget_max: 10000,
  required_skills: ['React', 'TypeScript', 'Node.js']
})

// Get user profile
const profile = await getUserProfile(userId)
```

### Server-Side (API Routes & Server Actions)

```tsx
import { serverGetUserProfile, serverGetAllEngineers } from '@/lib/db-utils'
import { createClient } from '@/lib/supabase/server'

// Server action example
async function fetchEngineers() {
  const engineers = await serverGetAllEngineers()
  return engineers
}

// API route example
export async function GET(request: Request) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('engineers')
    .select('*')
  
  if (error) return Response.json({ error }, { status: 400 })
  return Response.json(data)
}
```

## Row Level Security (RLS)

All tables have RLS enabled. This means:
- Users can only read/write data they own
- Admins have special privileges
- All queries automatically filter by authenticated user

Example: A user can only update their own profile because of this RLS policy:
```sql
create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);
```

## Realtime Subscriptions (Optional)

For real-time features like live messaging:

```tsx
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

// Subscribe to new messages
const subscription = supabase
  .channel('messages')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'messages',
      filter: `recipient_id=eq.${userId}`
    },
    (payload) => {
      console.log('New message:', payload.new)
    }
  )
  .subscribe()

// Cleanup
subscription.unsubscribe()
```

## Troubleshooting

### "PGRST000 - JWT signature is invalid"
- Check that NEXT_PUBLIC_SUPABASE_ANON_KEY is correct
- Verify you're using the Anon key, not the Service Role key

### "RLS policy error"
- Make sure you're authenticated before writing data
- Check that the user ID matches the policy requirements

### "Table does not exist"
- Verify you ran both SQL migration scripts
- Check that tables appear in Supabase table editor

### "No rows returned"
- Common for first query, expected behavior
- Verify data exists in Supabase dashboard

## Next Steps

1. Update authentication pages to use Supabase Auth
2. Migrate existing localStorage data to Supabase
3. Update components to fetch from Supabase tables
4. Test RLS policies with different user roles
5. Set up realtime subscriptions for messaging

## Additional Resources

- [Supabase Docs](https://supabase.com/docs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Realtime Guide](https://supabase.com/docs/guides/realtime)
