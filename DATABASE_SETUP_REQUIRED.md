# Database Setup Required

The application uses a Neon PostgreSQL database for persistent data storage. Before using the application, you need to initialize the database schema.

## Quick Start

### Step 1: Initialize the Database

Visit this URL in your browser or make a POST request:

```
POST http://localhost:3000/api/db/init
```

Or visit the setup page:
```
http://localhost:3000/setup
```

This will create all necessary tables:
- `users` - Stores user accounts and profiles
- `jobs` - Stores job postings
- `news` - Stores news/announcements
- `messages` - Stores messages between users
- `profile_views` - Tracks profile view analytics

### Step 2: Set Environment Variables

Make sure your Neon database connection string is configured:

```
POSTGRES_URL=postgresql://user:password@host/database
```

or

```
DATABASE_URL=postgresql://user:password@host/database
```

or

```
NEON_DATABASE_URL=postgresql://user:password@host/database
```

## Troubleshooting

### Error: "relation 'users' does not exist"

This means the database tables haven't been created yet. Run the initialization:

```bash
curl -X POST http://localhost:3000/api/db/init
```

### Error: "No database connection string found"

Add one of these environment variables to your `.env` file or Vercel project settings:
- `POSTGRES_URL`
- `DATABASE_URL`
- `NEON_DATABASE_URL`

### Everything Initialized But Still Getting Errors?

Try visiting `/setup` page which will attempt to initialize the database automatically.

## Database Schema

The database contains these main tables:

**users** - User accounts
- id (UUID)
- email (unique)
- password_hash
- first_name, last_name
- role (engineer, admin, recruiter)
- profile_setup_complete (boolean)
- Various profile fields (title, skills, bio, etc.)

**jobs** - Job postings
- id (UUID)
- title, description, skills
- budget, duration
- created_by (references users)

**messages** - Direct messages between users
- id (UUID)
- sender_id, recipient_id (references users)
- subject, message content
- read status

**news** - News/announcements
- id (UUID)
- title, excerpt, content
- category
- created_by (references users)

**profile_views** - Analytics on profile visits
- id (UUID)
- profile_id (references users)
- viewer_id, viewer_ip
- timestamp

## Notes

- The app falls back to localStorage if no database is configured
- Database tables are idempotent (safe to run init multiple times)
- All user data is persisted in the database once initialized
