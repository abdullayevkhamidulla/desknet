import { neon } from '@neondatabase/serverless'

function getSQL() {
  const connStr = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
  if (!connStr) throw new Error('No database connection string found')
  return neon(connStr)
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')

    if (!clientId) {
      return Response.json({ error: 'Client ID required' }, { status: 400 })
    }

    const db = getSQL()
    const jobs = await db`
      SELECT * FROM client_jobs 
      WHERE client_id = ${clientId}
      ORDER BY created_at DESC
    `

    return Response.json({ success: true, jobs })
  } catch (error: any) {
    console.error('[v0] Error fetching client jobs:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { clientId, title, description, skills, budget, duration, imageFile } = body

    if (!clientId || !title || !description) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const db = getSQL()
    const result = await db`
      INSERT INTO client_jobs (client_id, title, description, skills, budget, duration, status, image_file)
      VALUES (${clientId}, ${title}, ${description}, ${skills || ''}, ${budget || ''}, ${duration || ''}, 'pending', ${imageFile || null})
      RETURNING *
    `

    return Response.json({ success: true, job: result[0] })
  } catch (error: any) {
    console.error('[v0] Error creating client job:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
