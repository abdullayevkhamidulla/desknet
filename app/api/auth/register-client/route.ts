import { sql } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { neon } from '@neondatabase/serverless'

function getSQL() {
  const connStr = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
  if (!connStr) throw new Error('No database connection string found')
  return neon(connStr)
}

// SQL to create all necessary tables
const CREATE_TABLES_SQL = `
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

CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_client_jobs_client_id ON client_jobs(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_engineer_id ON tickets(engineer_id);
CREATE INDEX IF NOT EXISTS idx_company_users_client_id ON company_users(client_id);
`

// Initialize database tables if they don't exist
async function ensureDatabaseTablesExist() {
  try {
    const db = getSQL()
    // Test if clients table exists with a simple query
    await db`SELECT 1 FROM clients LIMIT 1`
    console.log('[v0] Database tables already exist')
    return true
  } catch (error: any) {
    if (error?.code === '42P01' || error?.message?.includes('does not exist')) {
      console.log('[v0] Tables do not exist, initializing database...')
      try {
        const db = getSQL()
        
        // Create each table individually using template literals
        // Clients table
        await db`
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
          )
        `
        
        // Client jobs table
        await db`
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
          )
        `
        
        // Tickets table
        await db`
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
          )
        `
        
        // Company users table
        await db`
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
          )
        `
        
        // Create indices
        await db`CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email)`
        await db`CREATE INDEX IF NOT EXISTS idx_client_jobs_client_id ON client_jobs(client_id)`
        await db`CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id)`
        await db`CREATE INDEX IF NOT EXISTS idx_tickets_engineer_id ON tickets(engineer_id)`
        await db`CREATE INDEX IF NOT EXISTS idx_company_users_client_id ON company_users(client_id)`
        
        console.log('[v0] Database tables initialized successfully')
        return true
      } catch (initError: any) {
        console.error('[v0] Failed to initialize database:', initError)
        return false
      }
    }
    // Other errors - database might not be available
    console.error('[v0] Database error during table check:', error?.message)
    return false
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      companyName,
      contactFirstName,
      contactLastName,
      companyEmail,
      password,
      companySize,
      country,
      industry,
      website,
    } = body

    // Validate required fields
    if (!companyName || !contactFirstName || !contactLastName || !companyEmail || !password || !companySize) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Ensure database tables exist
    const dbReady = await ensureDatabaseTablesExist()
    if (!dbReady) {
      return Response.json(
        { error: 'Database initialization failed. Please try again.' },
        { status: 503 }
      )
    }

    const db = getSQL()

    // Check if email already exists
    const existing = await db`SELECT id FROM clients WHERE email = ${companyEmail.toLowerCase()} LIMIT 1`
    if (existing.length > 0) {
      return Response.json(
        { error: 'This email is already registered' },
        { status: 409 }
      )
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    // Create client
    const result = await db`
      INSERT INTO clients (
        email, password_hash, company_name, contact_first_name, contact_last_name,
        company_email, company_size, country, industry, website
      ) VALUES (
        ${companyEmail.toLowerCase()}, ${passwordHash}, ${companyName},
        ${contactFirstName}, ${contactLastName}, ${companyEmail.toLowerCase()},
        ${companySize}, ${country || ''}, ${industry || ''}, ${website || ''}
      )
      RETURNING id, email, company_name, contact_first_name, contact_last_name, company_email, company_size, country, industry, website, created_at
    `

    if (result.length > 0) {
      const client = result[0]
      return Response.json({
        success: true,
        client: {
          id: client.id,
          email: client.email,
          companyName: client.company_name,
          contactFirstName: client.contact_first_name,
          contactLastName: client.contact_last_name,
          companyEmail: client.company_email,
          companySize: client.company_size,
          country: client.country,
          industry: client.industry,
          website: client.website,
          role: 'client',
        },
      })
    }

    return Response.json({ error: 'Failed to create client' }, { status: 500 })
  } catch (error: any) {
    console.error('[v0] Client registration error:', error)
    return Response.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    )
  }
}
