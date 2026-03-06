import bcrypt from 'bcryptjs'
import { neon } from '@neondatabase/serverless'

function getSQL() {
  const connStr = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
  if (!connStr) throw new Error('No database connection string found')
  return neon(connStr)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return Response.json({ error: 'Email and password required' }, { status: 400 })
    }

    const db = getSQL()
    const result = await db`SELECT * FROM clients WHERE email = ${email.toLowerCase()} LIMIT 1`

    if (result.length === 0) {
      return Response.json({ error: 'Email not found. Please register first.' }, { status: 401 })
    }

    const client = result[0]
    const passwordMatch = await bcrypt.compare(password, client.password_hash)

    if (!passwordMatch) {
      return Response.json({ error: 'Invalid password' }, { status: 401 })
    }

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
  } catch (error: any) {
    console.error('[v0] Client login error:', error)
    return Response.json({ error: error.message || 'Login failed' }, { status: 500 })
  }
}
