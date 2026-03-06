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
      SELECT * FROM company_users 
      WHERE client_id = ${clientId} 
      ORDER BY created_at DESC
    `

    return NextResponse.json({ success: true, members })
  } catch (error: any) {
    console.error('[v0] Error fetching team members:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch team members' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, name, position, contactNumber, email } = body

    if (!clientId || !name || !position || !contactNumber) {
      return NextResponse.json(
        { success: false, error: 'Client ID, name, position, and contact number are required' },
        { status: 400 }
      )
    }

    const result = await sql`
      INSERT INTO company_users (client_id, name, position, contact_number, email)
      VALUES (${clientId}, ${name}, ${position}, ${contactNumber}, ${email || null})
      RETURNING *
    `

    return NextResponse.json({ success: true, member: result[0] })
  } catch (error: any) {
    console.error('[v0] Error adding team member:', error)
    return NextResponse.json({ success: false, error: 'Failed to add team member' }, { status: 500 })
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

    await sql`
      DELETE FROM company_users 
      WHERE id = ${memberId} AND client_id = ${clientId}
    `

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[v0] Error removing team member:', error)
    return NextResponse.json({ success: false, error: 'Failed to remove team member' }, { status: 500 })
  }
}
