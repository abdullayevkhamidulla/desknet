import { neon } from '@neondatabase/serverless'
import { NextRequest, NextResponse } from 'next/server'

function getDb() {
  return neon(process.env.DATABASE_URL!)
}

export async function GET(request: NextRequest) {
  try {
    const sql = getDb()
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('client_id')
    const type = searchParams.get('type') || 'overview'

    // Admin mode: return all records when no client_id
    if (!clientId) {
      const [billingAdvice, invoices] = await Promise.all([
        sql`SELECT * FROM billing_advice ORDER BY created_at DESC`,
        sql`SELECT * FROM invoices ORDER BY created_at DESC`,
      ])
      return NextResponse.json({ billingAdvice, invoices })
    }

    if (type === 'advice') {
      const advice = await sql`
        SELECT * FROM billing_advice 
        WHERE client_id = ${clientId}
        ORDER BY billing_month DESC
      `
      return NextResponse.json({ advice })
    }

    if (type === 'invoices') {
      const status = searchParams.get('status')
      let invoices
      if (status && status !== 'all') {
        invoices = await sql`
          SELECT * FROM invoices 
          WHERE client_id = ${clientId} AND status = ${status}
          ORDER BY issue_date DESC
        `
      } else {
        invoices = await sql`
          SELECT * FROM invoices 
          WHERE client_id = ${clientId}
          ORDER BY issue_date DESC
        `
      }
      return NextResponse.json({ invoices })
    }

    if (type === 'history') {
      const history = await sql`
        SELECT * FROM billing_history 
        WHERE client_id = ${clientId}
        ORDER BY event_date DESC
        LIMIT 50
      `
      return NextResponse.json({ history })
    }

    // Overview - return summary stats
    const [adviceRows, invoiceRows, historyRows] = await Promise.all([
      sql`SELECT * FROM billing_advice WHERE client_id = ${clientId} ORDER BY billing_month DESC LIMIT 6`,
      sql`SELECT * FROM invoices WHERE client_id = ${clientId} ORDER BY issue_date DESC LIMIT 10`,
      sql`SELECT * FROM billing_history WHERE client_id = ${clientId} ORDER BY event_date DESC LIMIT 20`,
    ])

    const totalOutstanding = invoiceRows
      .filter((inv: Record<string, unknown>) => inv.status === 'issued' || inv.status === 'overdue')
      .reduce((sum: number, inv: Record<string, unknown>) => sum + Number(inv.amount), 0)

    const totalPaid = invoiceRows
      .filter((inv: Record<string, unknown>) => inv.status === 'paid')
      .reduce((sum: number, inv: Record<string, unknown>) => sum + Number(inv.amount), 0)

    const pendingApprovals = adviceRows.filter(
      (a: Record<string, unknown>) => a.status === 'pending'
    ).length

    const overdueCount = invoiceRows.filter(
      (inv: Record<string, unknown>) => inv.status === 'overdue'
    ).length

    return NextResponse.json({
      advice: adviceRows,
      invoices: invoiceRows,
      history: historyRows,
      summary: {
        totalOutstanding,
        totalPaid,
        pendingApprovals,
        overdueCount,
        invoiceCount: invoiceRows.length,
      },
    })
  } catch (error) {
    console.error('Billing API error:', error)
    return NextResponse.json({ error: 'Failed to fetch billing data' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const sql = getDb()
    const body = await request.json()
    const { action } = body

    if (action === 'create_advice') {
      const { client_id, title, month, total_amount, currency, notes } = body
      const result = await sql`
        INSERT INTO billing_advice (client_id, title, month, total_amount, currency, notes, status)
        VALUES (${client_id}, ${title || 'Billing Advice'}, ${month || ''}, ${total_amount || 0}, ${currency || 'USD'}, ${notes || ''}, 'pending')
        RETURNING *
      `
      return NextResponse.json({ success: true, advice: result[0] })
    }

    if (action === 'approve_advice') {
      const { adviceId, approvedBy } = body
      await sql`
        UPDATE billing_advice 
        SET status = 'approved', approved_by = ${approvedBy}, approved_at = NOW(), updated_at = NOW()
        WHERE id = ${adviceId}
      `
      await sql`
        INSERT INTO billing_history (client_id, event_type, event_description, reference_id, reference_type, amount, performed_by)
        SELECT client_id, 'advice_approved', 
          'Billing advice for ' || TO_CHAR(billing_month, 'Month YYYY') || ' approved',
          ${adviceId}::text, 'billing_advice', total_amount, ${approvedBy}
        FROM billing_advice WHERE id = ${adviceId}
      `
      return NextResponse.json({ success: true, message: 'Billing advice approved' })
    }

    if (action === 'reject_advice') {
      const { adviceId, rejectedBy, reason } = body
      await sql`
        UPDATE billing_advice 
        SET status = 'rejected', notes = COALESCE(notes, '') || ' | Rejected: ' || ${reason || 'No reason given'}, updated_at = NOW()
        WHERE id = ${adviceId}
      `
      await sql`
        INSERT INTO billing_history (client_id, event_type, event_description, reference_id, reference_type, performed_by)
        SELECT client_id, 'advice_rejected', 
          'Billing advice for ' || TO_CHAR(billing_month, 'Month YYYY') || ' rejected: ' || ${reason || 'No reason'},
          ${adviceId}::text, 'billing_advice', ${rejectedBy}
        FROM billing_advice WHERE id = ${adviceId}
      `
      return NextResponse.json({ success: true, message: 'Billing advice rejected' })
    }

    if (action === 'download_invoice') {
      const { invoiceId, downloadedBy } = body
      await sql`
        INSERT INTO billing_history (client_id, event_type, event_description, reference_id, reference_type, performed_by)
        SELECT client_id, 'invoice_downloaded', 
          'Invoice ' || invoice_number || ' downloaded',
          ${invoiceId}::text, 'invoice', ${downloadedBy}
        FROM invoices WHERE id = ${invoiceId}
      `
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Billing POST error:', error)
    return NextResponse.json({ error: 'Failed to process billing action' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sql = getDb()
    const body = await request.json()
    const { adviceId, action } = body

    if (action === 'send') {
      await sql`UPDATE billing_advice SET status = 'sent', updated_at = NOW() WHERE id = ${adviceId}`
    } else if (action === 'approve') {
      await sql`UPDATE billing_advice SET status = 'approved', approved_at = NOW(), updated_at = NOW() WHERE id = ${adviceId}`
    } else if (action === 'reject') {
      await sql`UPDATE billing_advice SET status = 'rejected', updated_at = NOW() WHERE id = ${adviceId}`
    } else if (action === 'invoice') {
      const advice = await sql`SELECT * FROM billing_advice WHERE id = ${adviceId}`
      if (advice[0]) {
        const a = advice[0] as any
        const invoiceNumber = 'INV-' + Date.now().toString().slice(-8)
        await sql`
          INSERT INTO invoices (client_id, billing_advice_id, invoice_number, title, amount, total_amount, currency, status, issued_date, due_date)
          VALUES (${a.client_id}, ${adviceId}, ${invoiceNumber}, ${a.title}, ${a.total_amount}, ${a.total_amount}, ${a.currency}, 'sent', CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days')
        `
        await sql`UPDATE billing_advice SET status = 'invoiced', updated_at = NOW() WHERE id = ${adviceId}`
      }
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Billing PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update billing' }, { status: 500 })
  }
}
