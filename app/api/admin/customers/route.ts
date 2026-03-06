import { sql } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    // First check if the clients table exists by trying a simple query
    try {
      const clients = await sql`
        SELECT 
          c.*,
          c.country as company_country,
          COALESCE(c.account_status, 'pending') as status,
          (SELECT COUNT(*) FROM client_jobs WHERE client_id = c.id) as total_jobs,
          (SELECT COUNT(*) FROM tickets WHERE client_id = c.id) as total_tickets
        FROM clients c
        ORDER BY c.created_at DESC
      `
      return NextResponse.json({ success: true, customers: clients })
    } catch (error: any) {
      // If table doesn't exist, return empty list with message
      if (error?.message?.includes('does not exist')) {
        console.log('[v0] Clients table does not exist yet. Database needs initialization.')
        return NextResponse.json({ 
          success: true, 
          customers: [],
          message: 'Database tables not yet initialized. Please run database initialization.'
        })
      }
      throw error
    }
  } catch (error: any) {
    console.error('[v0] Error fetching customers:', error?.message)
    return NextResponse.json({ success: true, customers: [], error: error?.message })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { clientId, action, ...data } = body

    try {
      if (action === 'update_status') {
        await sql`UPDATE clients SET account_status = ${data.status}, updated_at = NOW() WHERE id = ${clientId}`
      } else if (action === 'suspend') {
        await sql`UPDATE clients SET account_status = 'suspended', updated_at = NOW() WHERE id = ${clientId}`
      } else if (action === 'activate') {
        await sql`UPDATE clients SET account_status = 'approved', updated_at = NOW() WHERE id = ${clientId}`
      }
      return NextResponse.json({ success: true })
    } catch (error: any) {
      if (error?.message?.includes('does not exist')) {
        return NextResponse.json({ 
          success: false, 
          error: 'Database tables not initialized',
          message: 'Please run database initialization first'
        }, { status: 503 })
      }
      throw error
    }
  } catch (error: any) {
    console.error('[v0] Error updating customer:', error?.message)
    return NextResponse.json({ success: false, error: error?.message }, { status: 500 })
  }
}
