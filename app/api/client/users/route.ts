import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')

    if (!clientId) {
      return NextResponse.json({ success: false, error: 'Client ID required' }, { status: 400 })
    }

    const members = await sql`
      SELECT id, name, email, position, role, status, contact_number, last_active, created_at
      FROM company_users
      WHERE client_id = ${clientId}
      ORDER BY created_at DESC
    `

    return NextResponse.json({ success: true, members })
  } catch (error: any) {
    console.error('[v0] Error fetching users:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, name, email, position, role, contactNumber, invitedBy } = body

    if (!clientId || !name || !email) {
      return NextResponse.json({ success: false, error: 'Client ID, name, and email are required' }, { status: 400 })
    }

    // Check for duplicate email within same client
    const existing = await sql`
      SELECT id FROM company_users WHERE client_id = ${clientId} AND email = ${email}
    `
    if (existing.length > 0) {
      return NextResponse.json({ success: false, error: 'A user with this email already exists' }, { status: 409 })
    }

    const result = await sql`
      INSERT INTO company_users (client_id, name, email, position, role, status, contact_number, invited_by)
      VALUES (${clientId}, ${name}, ${email}, ${position || null}, ${role || 'viewer'}, 'pending', ${contactNumber || null}, ${invitedBy || null})
      RETURNING *
    `

    // Log the activity
    await sql`
      INSERT INTO user_activity_logs (client_id, user_id, user_name, user_email, action, description)
      VALUES (${clientId}, ${result[0].id}, ${name}, ${email}, 'user_invited', ${'Invited ' + name + ' (' + email + ') as ' + (role || 'viewer')})
    `

    return NextResponse.json({ success: true, member: result[0] })
  } catch (error: any) {
    console.error('[v0] Error adding user:', error)
    return NextResponse.json({ success: false, error: 'Failed to add user' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { memberId, clientId, role, status, name, position, contactNumber } = body

    if (!memberId || !clientId) {
      return NextResponse.json({ success: false, error: 'Member ID and Client ID required' }, { status: 400 })
    }

    const result = await sql`
      UPDATE company_users SET
        role = COALESCE(${role || null}, role),
        status = COALESCE(${status || null}, status),
        name = COALESCE(${name || null}, name),
        position = COALESCE(${position || null}, position),
        contact_number = COALESCE(${contactNumber || null}, contact_number),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${memberId} AND client_id = ${clientId}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    // Log the activity
    const actionDesc = role ? `Role changed to ${role}` : status ? `Status changed to ${status}` : 'User details updated'
    await sql`
      INSERT INTO user_activity_logs (client_id, user_id, user_name, user_email, action, description)
      VALUES (${clientId}, ${memberId}, ${result[0].name}, ${result[0].email}, 'user_updated', ${actionDesc})
    `

    return NextResponse.json({ success: true, member: result[0] })
  } catch (error: any) {
    console.error('[v0] Error updating user:', error)
    return NextResponse.json({ success: false, error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')
    const clientId = searchParams.get('clientId')

    if (!memberId || !clientId) {
      return NextResponse.json({ success: false, error: 'Member ID and Client ID required' }, { status: 400 })
    }

    // Get user info before deleting for the log
    const user = await sql`SELECT name, email FROM company_users WHERE id = ${memberId} AND client_id = ${clientId}`

    await sql`DELETE FROM company_users WHERE id = ${memberId} AND client_id = ${clientId}`

    // Log the activity
    if (user.length > 0) {
      await sql`
        INSERT INTO user_activity_logs (client_id, user_id, user_name, user_email, action, description)
        VALUES (${clientId}, ${memberId}, ${user[0].name}, ${user[0].email}, 'user_removed', ${'Removed ' + user[0].name + ' (' + user[0].email + ')'})
      `
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[v0] Error removing user:', error)
    return NextResponse.json({ success: false, error: 'Failed to remove user' }, { status: 500 })
  }
}
