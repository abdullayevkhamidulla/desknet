import { sql } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const tickets = await sql`
      SELECT 
        t.*,
        c.company_name,
        c.contact_first_name,
        c.contact_last_name,
        c.company_email,
        c.country as company_country,
        u.first_name as coordinator_first_name,
        u.last_name as coordinator_last_name
      FROM tickets t
      LEFT JOIN clients c ON t.client_id = c.id
      LEFT JOIN users u ON t.coordinator_id = u.id
      ORDER BY t.created_at DESC
    `

    // Get assignments for each ticket
    const assignments = await sql`
      SELECT 
        ta.*,
        u.first_name as engineer_first_name,
        u.last_name as engineer_last_name,
        u.email as engineer_email,
        u.country as engineer_country,
        u.skills as engineer_skills,
        ab.first_name as assigned_by_first_name,
        ab.last_name as assigned_by_last_name
      FROM ticket_assignments ta
      LEFT JOIN users u ON ta.engineer_id = u.id
      LEFT JOIN users ab ON ta.assigned_by = ab.id
      WHERE ta.status != 'removed'::VARCHAR
      ORDER BY ta.assigned_at DESC
    `

    // Group assignments by ticket_id
    const assignmentMap: Record<string, any[]> = {}
    for (const a of assignments) {
      if (!assignmentMap[a.ticket_id]) assignmentMap[a.ticket_id] = []
      assignmentMap[a.ticket_id].push(a)
    }

    const enrichedTickets = tickets.map((t: any) => ({
      ...t,
      assignments: assignmentMap[t.id] || [],
    }))

    return NextResponse.json({ success: true, tickets: enrichedTickets })
  } catch (error: any) {
    console.error('[v0] Error fetching tickets:', error?.message)
    return NextResponse.json({ success: true, tickets: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, description, service_type, country, site_location, priority, sla_hours, client_id, internal_notes } = body

    // Generate ticket number
    const countResult = await sql`SELECT COUNT(*) as count FROM tickets`
    const count = parseInt(countResult[0]?.count || '0', 10) + 1
    const ticketNumber = `TKT-${String(count).padStart(5, '0')}`

    const result = await sql`
      INSERT INTO tickets (ticket_number, client_id, title, description, service_type, country, site_location, priority, sla_hours, internal_notes, status, visibility)
      VALUES (${ticketNumber}, ${client_id || null}, ${title}, ${description || ''}, ${service_type || 'hourly'}, ${country || ''}, ${site_location || ''}, ${priority || 'medium'}, ${sla_hours || null}, ${internal_notes || ''}, 'new', 'internal')
      RETURNING *
    `

    // Log creation
    await sql`
      INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name)
      VALUES (${result[0].id}, 'ticket_created', ${'Ticket ' + ticketNumber + ' created'}, 'Admin')
    `

    return NextResponse.json({ success: true, ticket: result[0] })
  } catch (error: any) {
    console.error('[v0] Error creating ticket:', error?.message)
    return NextResponse.json({ success: false, error: error?.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticketId, action, ...data } = body

    if (action === 'update_status') {
      await sql`UPDATE tickets SET status = ${data.status}, updated_at = NOW() WHERE id = ${ticketId}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'status_changed', ${'Status changed to ' + data.status}, 'Admin')`
    } else if (action === 'update_visibility') {
      await sql`UPDATE tickets SET visibility = ${data.visibility}, updated_at = NOW() WHERE id = ${ticketId}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'visibility_changed', ${'Visibility changed to ' + data.visibility}, 'Admin')`
    } else if (action === 'assign_coordinator') {
      await sql`UPDATE tickets SET coordinator_id = ${data.coordinator_id}, updated_at = NOW() WHERE id = ${ticketId}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'coordinator_assigned', ${'Coordinator assigned'}, 'Admin')`
    } else if (action === 'assign_engineer') {
      await sql`
        INSERT INTO ticket_assignments (ticket_id, engineer_id, role, task_scope, site_contact, assigned_by)
        VALUES (${ticketId}, ${data.engineer_id}, ${data.role || 'primary'}, ${data.task_scope || ''}, ${data.site_contact || ''}, ${data.assigned_by || null})
      `
      await sql`UPDATE tickets SET status = 'engineer_assigned', visibility = 'assigned', updated_at = NOW() WHERE id = ${ticketId} AND status NOT IN ('in_progress'::VARCHAR, 'completed_pending'::VARCHAR, 'completed_approved'::VARCHAR)`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'engineer_assigned', ${'Engineer assigned: ' + (data.engineer_name || 'Unknown')}, 'Admin')`
    } else if (action === 'remove_engineer') {
      await sql`UPDATE ticket_assignments SET status = 'removed', removed_at = NOW(), removal_reason = ${data.reason || ''} WHERE id = ${data.assignment_id}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'engineer_removed', ${'Engineer removed: ' + (data.reason || 'No reason')}, 'Admin')`
    } else if (action === 'update_quotation') {
      await sql`UPDATE tickets SET quotation_amount = ${data.amount}, quotation_currency = ${data.currency || 'USD'}, quotation_notes = ${data.notes || ''}, quotation_file = ${data.file || null}, status = 'quotation_prepared', updated_at = NOW() WHERE id = ${ticketId}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'quotation_updated', ${'Quotation updated: ' + data.amount + ' ' + (data.currency || 'USD')}, 'Admin')`
    } else if (action === 'add_internal_note') {
      const existing = await sql`SELECT internal_notes FROM tickets WHERE id = ${ticketId}`
      const notes = (existing[0]?.internal_notes || '') + '\n\n[' + new Date().toISOString() + '] ' + data.note
      await sql`UPDATE tickets SET internal_notes = ${notes.trim()}, updated_at = NOW() WHERE id = ${ticketId}`
      await sql`INSERT INTO ticket_audit_log (ticket_id, action, details, performed_by_name) VALUES (${ticketId}, 'internal_note_added', 'Internal note added', 'Admin')`
    } else if (action === 'update_details') {
      await sql`UPDATE tickets SET title = COALESCE(${data.title}, title), description = COALESCE(${data.description}, description), priority = COALESCE(${data.priority}, priority), service_type = COALESCE(${data.service_type}, service_type), updated_at = NOW() WHERE id = ${ticketId}`
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('[v0] Error updating ticket:', error?.message)
    return NextResponse.json({ success: false, error: error?.message }, { status: 500 })
  }
}
