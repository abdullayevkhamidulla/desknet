import { createUser, getUserByEmail, sql } from '@/lib/db'
import bcrypt from 'bcryptjs'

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
    // Test if users table exists with a simple query
    await sql`SELECT 1 FROM users LIMIT 1`
    console.log('[v0] Database tables already exist')
    return true
  } catch (error: any) {
    if (error?.code === '42P01' || error?.message?.includes('does not exist')) {
      console.log('[v0] Tables do not exist, initializing database...')
      try {
        // Split by semicolon and execute statements
        const statements = CREATE_TABLES_SQL.split(';')
          .map(s => s.trim())
          .filter(s => s.length > 0)
        
        for (const statement of statements) {
          try {
            await sql.unsafe(statement)
          } catch (execError: any) {
            // Ignore "already exists" errors
            if (!execError.message?.includes('already exists')) {
              throw execError
            }
          }
        }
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
    const { email, password, firstName, lastName, country, role = 'engineer' } = body

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Ensure database tables exist
    const dbReady = await ensureDatabaseTablesExist()

    if (!dbReady) {
      console.log('[v0] Database initialization failed, using localStorage mode')
      return Response.json({
        success: true,
        message: 'User registered (localStorage mode - database unavailable)',
        dbStored: false,
        useLocalStorage: true,
      })
    }

    // Try to check if user exists in database
    try {
      const existingUser = await getUserByEmail(email.toLowerCase())
      if (existingUser) {
        return Response.json(
          { error: 'Email already registered' },
          { status: 409 }
        )
      }
    } catch (dbError) {
      console.log('[v0] Database check failed:', dbError)
      // Continue anyway
    }

    // Try to create user in database
    try {
      const salt = await bcrypt.genSalt(10)
      const passwordHash = await bcrypt.hash(password, salt)

      const newUser = await createUser({
        email: email.toLowerCase(),
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        role: role as 'engineer' | 'admin',
        country: country || '',
      })

      if (newUser) {
        console.log('[v0] User successfully registered in database:', newUser.id)
        return Response.json({
          success: true,
          user: {
            id: newUser.id,
            email: newUser.email,
            firstName: newUser.first_name,
            lastName: newUser.last_name,
            role: newUser.role,
            country: newUser.country,
          },
          dbStored: true,
        })
      }
    } catch (dbError) {
      console.log('[v0] Database registration failed:', dbError)
    }

    // Fallback to localStorage if database fails
    console.log('[v0] Using localStorage fallback for registration')
    return Response.json({
      success: true,
      message: 'User registered (localStorage mode)',
      dbStored: false,
      useLocalStorage: true,
    })
  } catch (error: any) {
    console.error('[v0] Registration error:', error)
    return Response.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    )
  }
}
