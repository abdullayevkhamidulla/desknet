import { sql } from '@/lib/db'

const CREATE_TABLES_SQL = `
-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'engineer',
  country VARCHAR(100),
  profile_setup_complete BOOLEAN DEFAULT FALSE,
  photo_file VARCHAR(255),
  title VARCHAR(255),
  experience VARCHAR(255),
  skills TEXT,
  certifications VARCHAR(255),
  hourly_rate VARCHAR(100),
  half_day_rate VARCHAR(100),
  full_day_rate VARCHAR(100),
  ticketing_systems VARCHAR(255),
  it_support VARCHAR(255),
  languages VARCHAR(255),
  language_proficiency VARCHAR(255),
  bio TEXT,
  cv_file TEXT,
  years_experience VARCHAR(50),
  expected_salary VARCHAR(100),
  work_type VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  skills TEXT,
  budget VARCHAR(100),
  duration VARCHAR(100),
  image_file VARCHAR(255),
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  excerpt TEXT,
  content TEXT,
  category VARCHAR(100),
  image_file VARCHAR(255),
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  subject VARCHAR(255),
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES users(id) ON DELETE CASCADE,
  viewer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  viewer_ip VARCHAR(45),
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_jobs_created_by ON jobs(created_by);
CREATE INDEX IF NOT EXISTS idx_news_created_by ON news(created_by);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_profile_views_profile ON profile_views(profile_id);

-- Create clients table for company/client registrations
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  contact_first_name VARCHAR(100) NOT NULL,
  contact_last_name VARCHAR(100) NOT NULL,
  company_email VARCHAR(255) NOT NULL,
  company_size VARCHAR(50) NOT NULL,
  country VARCHAR(100),
  industry VARCHAR(100),
  website VARCHAR(255),
  logo_file TEXT,
  account_status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create client_jobs table for jobs posted by clients (separate from admin jobs)
CREATE TABLE IF NOT EXISTS client_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  skills TEXT,
  budget VARCHAR(100),
  duration VARCHAR(100),
  status VARCHAR(50) DEFAULT 'pending',
  image_file VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create tickets table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  engineer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'open',
  priority VARCHAR(50) DEFAULT 'normal',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create company_users table for team members at client organizations
CREATE TABLE IF NOT EXISTS company_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_client_jobs_client_id ON client_jobs(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_engineer_id ON tickets(engineer_id);
CREATE INDEX IF NOT EXISTS idx_company_users_client_id ON company_users(client_id);
`

export async function POST() {
  try {
    // Check if database is configured
    const dbUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
    if (!dbUrl) {
      console.log('[v0] No database URL configured, localStorage-only mode')
      return Response.json({ 
        error: 'DATABASE_NOT_CONFIGURED', 
        details: 'No database connection string found. Using localStorage-only mode.' 
      }, { status: 503 })
    }

    // Split by semicolon but be careful with the content
    const statements = CREATE_TABLES_SQL.split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0)
    
    for (const statement of statements) {
      try {
        console.log('[v0] Executing:', statement.substring(0, 50) + '...')
        await sql.unsafe(statement)
      } catch (error: any) {
        // Some statements might fail if they already exist, that's okay
        if (error.message?.includes('already exists')) {
          console.log('[v0] Statement already exists, skipping')
        } else {
          throw error
        }
      }
    }

    return Response.json({ success: true, message: 'Database initialized successfully' })
  } catch (error: any) {
    console.error('[v0] Database initialization error:', error)
    // Check if it's a connection error
    if (error?.message?.includes('Failed to fetch') || error?.message?.includes('ECONNREFUSED') || error?.message?.includes('DATABASE_NOT_CONFIGURED')) {
      return Response.json({ 
        error: 'DATABASE_NOT_CONFIGURED', 
        details: 'Could not connect to database. Using localStorage-only mode.' 
      }, { status: 503 })
    }
    return Response.json({ error: 'Database initialization failed', details: String(error) }, { status: 500 })
  }
}

export async function GET() {
  return Response.json({ message: 'POST to this endpoint to initialize the database' })
}
