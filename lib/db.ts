import { neon } from '@neondatabase/serverless'

// Lazy initialization of database connection
let _sql: ReturnType<typeof neon> | null = null
let _dbAvailable: boolean | null = null
let _dbConnectionTested: boolean = false
let _dbConnectionWorks: boolean = false

// Check for any of the common Neon environment variable names
function getConnectionString(): string | undefined {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
}

function isDatabaseAvailable(): boolean {
  if (_dbAvailable === null) {
    _dbAvailable = !!getConnectionString()
    if (!_dbAvailable) {
      console.log('[v0] No database connection string found (checked POSTGRES_URL, DATABASE_URL, NEON_DATABASE_URL) - using localStorage fallback')
    }
  }
  return _dbAvailable
}

// Test if database connection actually works (not just configured)
async function testDatabaseConnection(): Promise<boolean> {
  if (_dbConnectionTested) {
    return _dbConnectionWorks
  }
  
  _dbConnectionTested = true
  
  if (!isDatabaseAvailable()) {
    _dbConnectionWorks = false
    return false
  }
  
  try {
    const testSql = getSQL()
    // Simple query to test connection
    await testSql`SELECT 1 as test`
    _dbConnectionWorks = true
    console.log('[v0] Database connection test: SUCCESS')
    return true
  } catch (error: any) {
    _dbConnectionWorks = false
    console.log('[v0] Database connection test: FAILED -', error?.message || 'Unknown error')
    return false
  }
}

function getSQL() {
  if (!isDatabaseAvailable()) {
    throw new Error('DATABASE_NOT_CONFIGURED')
  }
  if (!_sql) {
    const connStr = getConnectionString()!
    console.log('[v0] Initializing Neon connection with connection string:', connStr.substring(0, 20) + '...')
    _sql = neon(connStr)
  }
  return _sql
}

// Export a Proxy that forwards all calls to the lazy-initialized sql
export const sql = new Proxy(() => {}, {
  get(target, prop) {
    return (getSQL() as any)[prop]
  },
  apply(target, thisArg, args) {
    return getSQL()(...args)
  }
}) as ReturnType<typeof neon>

export interface User {
  id: string
  email: string
  password_hash: string
  first_name: string
  last_name: string
  role: 'engineer' | 'admin' | 'recruiter'
  country?: string
  profile_setup_complete: boolean
  photo_file?: string
  title?: string
  experience?: string
  skills?: string
  certifications?: string
  hourly_rate?: string
  half_day_rate?: string
  full_day_rate?: string
  ticketing_systems?: string
  it_support?: string
  languages?: string
  language_proficiency?: string
  bio?: string
  cv_file?: string
  years_experience?: string
  expected_salary?: string
  work_type?: string
  created_at?: string
  updated_at?: string
}

// Get user by email
export async function getUserByEmail(email: string): Promise<User | null> {
  // Test connection first
  const connectionWorks = await testDatabaseConnection()
  if (!connectionWorks) {
    return null
  }
  
  try {
    const result = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`
    return result[0] || null
  } catch (error: any) {
    if (error?.code === '42P01' || error?.message?.includes('does not exist')) {
      console.log('[v0] Database tables not initialized. Call /api/db/init to initialize.')
      return null
    }
    console.error('[v0] Error getting user by email:', error)
    // Mark connection as not working so we don't keep trying
    _dbConnectionWorks = false
    return null
  }
}

// Get user by ID
export async function getUserById(id: string): Promise<User | null> {
  // Test connection first
  const connectionWorks = await testDatabaseConnection()
  if (!connectionWorks) {
    return null
  }
  
  try {
    const result = await sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`
    return result[0] || null
  } catch (error: any) {
    console.error('[v0] Error getting user by ID:', error?.message || error)
    // Mark connection as not working so we don't keep trying
    _dbConnectionWorks = false
    return null
  }
}

// Create new user
export async function createUser(userData: {
  email: string
  password_hash: string
  first_name: string
  last_name: string
  role: 'engineer' | 'admin' | 'recruiter'
  country?: string
}): Promise<User | null> {
  if (!isDatabaseAvailable()) return null
  try {
    const country = userData.country || ''
    // Map 'admin' to 'recruiter' for the database constraint
    const dbRole = userData.role === 'admin' ? 'recruiter' : userData.role
    const result = await sql`
      INSERT INTO users (email, password_hash, first_name, last_name, role, country, profile_setup_complete) 
      VALUES (${userData.email}, ${userData.password_hash}, ${userData.first_name}, ${userData.last_name}, ${dbRole}, ${country}, false) 
      RETURNING *
    `
    return result[0] || null
  } catch (error) {
    console.error('[v0] Error creating user:', error)
    return null
  }
}

// Update user
export async function updateUser(id: string, updates: Partial<User>): Promise<User | null> {
  if (!isDatabaseAvailable()) return null
  try {
    const setClauses: string[] = []
    const values: any[] = []

    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id') {
        setClauses.push(key)
        values.push(value)
      }
    })

    if (setClauses.length === 0) return getUserById(id)

    // Build dynamic update using tagged template
    // For simplicity, handle common update cases
    const user = await getUserById(id)
    if (!user) return null

    const updatedUser = { ...user, ...updates }
    
    // Use nullish coalescing to preserve empty strings and only default undefined to null
    const result = await sql`
      UPDATE users SET 
        email = ${updatedUser.email},
        first_name = ${updatedUser.first_name},
        last_name = ${updatedUser.last_name},
        role = ${updatedUser.role},
        country = ${updatedUser.country ?? ''},
        profile_setup_complete = ${updatedUser.profile_setup_complete ?? false},
        photo_file = ${updatedUser.photo_file ?? null},
        title = ${updatedUser.title ?? null},
        experience = ${updatedUser.experience ?? null},
        skills = ${updatedUser.skills ?? null},
        certifications = ${updatedUser.certifications ?? null},
        hourly_rate = ${updatedUser.hourly_rate ?? null},
        half_day_rate = ${updatedUser.half_day_rate ?? null},
        full_day_rate = ${updatedUser.full_day_rate ?? null},
        ticketing_systems = ${updatedUser.ticketing_systems ?? null},
        it_support = ${updatedUser.it_support ?? null},
        languages = ${updatedUser.languages ?? null},
        language_proficiency = ${updatedUser.language_proficiency ?? null},
        bio = ${updatedUser.bio ?? null},
        cv_file = ${updatedUser.cv_file ?? null},
        years_experience = ${updatedUser.years_experience ?? null},
        expected_salary = ${updatedUser.expected_salary ?? null},
        work_type = ${updatedUser.work_type ?? null},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `
    return result[0] || null
  } catch (error) {
    console.error('[v0] Error updating user:', error)
    return null
  }
}

// Get all engineers
export async function getEngineers(): Promise<User[]> {
  if (!isDatabaseAvailable()) return []
  try {
    const result = await sql`SELECT * FROM users WHERE role = 'engineer' ORDER BY created_at DESC`
    return result || []
  } catch (error: any) {
    if (error?.code === '42P01' || error?.message?.includes('does not exist')) {
      console.log('[v0] Database tables not initialized. Call /api/db/init to initialize.')
      return []
    }
    console.error('[v0] Error getting engineers:', error)
    return []
  }
}

// Delete user
export async function deleteUser(id: string): Promise<boolean> {
  if (!isDatabaseAvailable()) return false
  try {
    await sql`DELETE FROM users WHERE id = ${id}`
    return true
  } catch (error) {
    console.error('[v0] Error deleting user:', error)
    return false
  }
}

// Send message
export async function sendMessage(senderId: string, recipientId: string, subject: string, message: string): Promise<boolean> {
  if (!isDatabaseAvailable()) return false
  try {
    await sql`
      INSERT INTO messages (sender_id, recipient_id, subject, message) 
      VALUES (${senderId}, ${recipientId}, ${subject}, ${message})
    `
    return true
  } catch (error) {
    console.error('[v0] Error sending message:', error)
    return false
  }
}

// Get messages for user
export async function getMessages(userId: string): Promise<any[]> {
  if (!isDatabaseAvailable()) return []
  try {
    const result = await sql`SELECT * FROM messages WHERE recipient_id = ${userId} ORDER BY created_at DESC`
    return result || []
  } catch (error) {
    console.error('[v0] Error getting messages:', error)
    return []
  }
}

// Record a profile view
export async function recordProfileView(profileId: string, viewerId?: string, viewerIp?: string): Promise<boolean> {
  if (!isDatabaseAvailable()) return false
  try {
    await sql`
      INSERT INTO profile_views (profile_id, viewer_id, viewer_ip) 
      VALUES (${profileId}, ${viewerId ?? null}, ${viewerIp ?? null})
    `
    return true
  } catch (error) {
    console.error('[v0] Error recording profile view:', error)
    return false
  }
}

// Get profile view count for a user
export async function getProfileViewCount(profileId: string, days: number = 30): Promise<number> {
  if (!isDatabaseAvailable()) return 0
  try {
    const result = await sql`
      SELECT COUNT(*) as count FROM profile_views 
      WHERE profile_id = ${profileId} 
      AND viewed_at > NOW() - INTERVAL '${days} days'
    `
    return parseInt(result[0]?.count || '0', 10)
  } catch (error) {
    console.error('[v0] Error getting profile view count:', error)
    return 0
  }
}

// Get profile views over time (for analytics)
export async function getProfileViewsOverTime(profileId: string, days: number = 7): Promise<{ date: string; views: number }[]> {
  if (!isDatabaseAvailable()) return []
  try {
    const result = await sql`
      SELECT DATE(viewed_at) as date, COUNT(*) as views 
      FROM profile_views 
      WHERE profile_id = ${profileId} 
      AND viewed_at > NOW() - INTERVAL '${days} days'
      GROUP BY DATE(viewed_at)
      ORDER BY date ASC
    `
    return result.map((row: any) => ({
      date: row.date,
      views: parseInt(row.views, 10)
    }))
  } catch (error) {
    console.error('[v0] Error getting profile views over time:', error)
    return []
  }
}

// Mark profile setup as complete
export async function markProfileSetupComplete(userId: string, questionsCompleted: number = 8): Promise<boolean> {
  if (!isDatabaseAvailable()) return false
  try {
    await sql`
      UPDATE users SET profile_setup_complete = true, completed_questions = ${questionsCompleted}
      WHERE id = ${userId}
    `
    return true
  } catch (error) {
    console.error('[v0] Error marking profile setup complete:', error)
    return false
  }
}

// Check if user has completed profile setup
export async function hasCompletedProfileSetup(userId: string): Promise<boolean> {
  if (!isDatabaseAvailable()) return false
  try {
    const result = await sql`SELECT profile_setup_complete FROM users WHERE id = ${userId}`
    return result[0]?.profile_setup_complete === true
  } catch (error) {
    console.error('[v0] Error checking profile setup:', error)
    return false
  }
}
