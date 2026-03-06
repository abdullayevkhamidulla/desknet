import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')
    const userId = searchParams.get('userId')
    const action = searchParams.get('action')
    const limit = parseInt(searchParams.get('limit') || '50', 10)

    if (!clientId) {
      return NextResponse.json({ success: false, error: 'Client ID required' }, { status: 400 })
    }

    let logs
    if (userId) {
      logs = await sql`
        SELECT * FROM user_activity_logs
        WHERE client_id = ${clientId} AND user_id = ${userId}
        ORDER BY created_at DESC LIMIT ${limit}
      `
    } else if (action) {
      logs = await sql`
        SELECT * FROM user_activity_logs
        WHERE client_id = ${clientId} AND action = ${action}
        ORDER BY created_at DESC LIMIT ${limit}
      `
    } else {
      logs = await sql`
        SELECT * FROM user_activity_logs
        WHERE client_id = ${clientId}
        ORDER BY created_at DESC LIMIT ${limit}
      `
    }

    return NextResponse.json({ success: true, logs })
  } catch (error: any) {
    console.error('[v0] Error fetching activity logs:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch activity logs' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, userId, userName, userEmail, action, description, metadata } = body

    if (!clientId || !action) {
      return NextResponse.json({ success: false, error: 'Client ID and action required' }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO user_activity_logs (client_id, user_id, user_name, user_email, action, description, metadata)
      VALUES (${clientId}, ${userId || null}, ${userName || null}, ${userEmail || null}, ${action}, ${description || null}, ${JSON.stringify(metadata || {})})
      RETURNING *
    `

    return NextResponse.json({ success: true, log: result[0] })
  } catch (error: any) {
    console.error('[v0] Error creating activity log:', error)
    return NextResponse.json({ success: false, error: 'Failed to create activity log' }, { status: 500 })
  }
}
