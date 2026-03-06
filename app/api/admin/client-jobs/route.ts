import { neon } from '@neondatabase/serverless'

function getSQL() {
  const connStr = process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
  if (!connStr) throw new Error('No database connection string found')
  return neon(connStr)
}

export async function GET() {
  try {
    const db = getSQL()

    const jobs = await db`
      SELECT 
        cj.*,
        c.company_name,
        c.company_email,
        c.contact_first_name,
        c.contact_last_name,
        c.company_size,
        c.industry,
        c.country as company_country
      FROM client_jobs cj
      JOIN clients c ON c.id = cj.client_id
      ORDER BY cj.created_at DESC
    `

    return Response.json({ success: true, jobs })
  } catch (error: any) {
    console.error('[v0] Error fetching client jobs for admin:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { jobId, status } = body

    if (!jobId || !status) {
      return Response.json({ error: 'Job ID and status required' }, { status: 400 })
    }

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return Response.json({ error: 'Invalid status' }, { status: 400 })
    }

    const db = getSQL()
    const result = await db`
      UPDATE client_jobs 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${jobId}
      RETURNING *
    `

    if (result.length === 0) {
      return Response.json({ error: 'Job not found' }, { status: 404 })
    }

    return Response.json({ success: true, job: result[0] })
  } catch (error: any) {
    console.error('[v0] Error updating client job status:', error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
