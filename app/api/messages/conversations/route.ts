import { neon } from '@neondatabase/serverless'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

function getSQL() {
  return neon(process.env.DATABASE_URL!)
}

function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)
}

// GET - Fetch all conversations for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Validate UUID format - localStorage fallback IDs like "admin-1" are not valid UUIDs
    if (!isValidUUID(userId)) {
      return NextResponse.json({ conversations: [] })
    }

    const sql = getSQL()

    // Get unique conversations with last message
    const conversations = await sql`
      WITH ranked_messages AS (
        SELECT
          CASE 
            WHEN sender_id = ${userId} THEN receiver_id 
            ELSE sender_id 
          END as partner_id,
          content as last_message,
          created_at as last_message_time,
          sender_id,
          ROW_NUMBER() OVER (
            PARTITION BY 
              CASE 
                WHEN sender_id = ${userId} THEN receiver_id 
                ELSE sender_id 
              END
            ORDER BY created_at DESC
          ) as rn
        FROM messages
        WHERE sender_id = ${userId} OR receiver_id = ${userId}
      ),
      last_messages AS (
        SELECT partner_id, last_message, last_message_time, sender_id
        FROM ranked_messages
        WHERE rn = 1
      ),
      unread_counts AS (
        SELECT 
          sender_id as partner_id,
          COUNT(*) as unread_count
        FROM messages
        WHERE receiver_id = ${userId} AND is_read = false
        GROUP BY sender_id
      )
      SELECT 
        u.id as partner_id,
        u.first_name,
        u.last_name,
        u.email,
        u.photo_file as profile_picture,
        u.role,
        lm.last_message,
        lm.last_message_time,
        COALESCE(uc.unread_count, 0)::int as unread_count,
        us.is_online,
        us.last_seen
      FROM last_messages lm
      JOIN users u ON u.id = lm.partner_id
      LEFT JOIN unread_counts uc ON uc.partner_id = lm.partner_id
      LEFT JOIN user_status us ON us.user_id = lm.partner_id
      ORDER BY lm.last_message_time DESC NULLS LAST
    `

    return NextResponse.json({ conversations })
  } catch (error) {
    console.error('Error fetching conversations:', error)
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 })
  }
}
