import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')
    const clientEmail = searchParams.get('email')

    console.log('[v0] Fetching profile for clientId:', clientId, 'email:', clientEmail)

    if (!clientId && !clientEmail) {
      return NextResponse.json({ success: false, error: 'Client ID or email required' }, { status: 400 })
    }

    let result = null

    // First, try to fetch by UUID if it's a valid UUID
    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientId || '')
    
    if (isValidUUID && clientId) {
      console.log('[v0] Valid UUID format, fetching by UUID:', clientId)
      result = await sql`SELECT * FROM clients WHERE id = ${clientId}::uuid LIMIT 1`
    } else if (clientEmail) {
      // If email is provided, use it as fallback
      console.log('[v0] Fetching by email:', clientEmail)
      result = await sql`SELECT * FROM clients WHERE email = ${clientEmail.toLowerCase()} LIMIT 1`
    } else if (clientId) {
      // Last resort: try to fetch by integer ID for legacy support
      console.log('[v0] Non-UUID clientId, attempting legacy lookup:', clientId)
      result = await sql`SELECT * FROM clients WHERE email LIKE ${`%${clientId}%`} LIMIT 1`
    }

    console.log('[v0] Query result for client profile:', result?.length || 0, 'rows')
    if (result && result.length > 0) {
      console.log('[v0] Found client company name:', result[0].company_name)
      return NextResponse.json({ success: true, company: result[0] })
    }

    console.log('[v0] No company data found for clientId:', clientId)
    return NextResponse.json({ success: true, company: null })
  } catch (error: any) {
    console.error('[v0] Error fetching company profile:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch company profile' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, email, ...updates } = body

    if (!clientId && !email) {
      return NextResponse.json({ success: false, error: 'Client ID or email required' }, { status: 400 })
    }

    let result = null
    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientId || '')

    if (isValidUUID && clientId) {
      // Update by UUID
      result = await sql`
        UPDATE clients SET
          company_name = COALESCE(${updates.company_name ?? null}, company_name),
          company_email = COALESCE(${updates.company_email ?? null}, company_email),
          website = COALESCE(${updates.website ?? null}, website),
          phone = COALESCE(${updates.phone ?? null}, phone),
          industry = COALESCE(${updates.industry ?? null}, industry),
          company_size = COALESCE(${updates.company_size ?? null}, company_size),
          company_description = COALESCE(${updates.company_description ?? null}, company_description),
          country = COALESCE(${updates.country ?? null}, country),
          billing_address = COALESCE(${updates.billing_address ?? null}, billing_address),
          billing_city = COALESCE(${updates.billing_city ?? null}, billing_city),
          billing_state = COALESCE(${updates.billing_state ?? null}, billing_state),
          billing_postal_code = COALESCE(${updates.billing_postal_code ?? null}, billing_postal_code),
          billing_country = COALESCE(${updates.billing_country ?? null}, billing_country),
          tax_id = COALESCE(${updates.tax_id ?? null}, tax_id),
          vat_number = COALESCE(${updates.vat_number ?? null}, vat_number),
          payment_terms = COALESCE(${updates.payment_terms ?? null}, payment_terms),
          preferred_currency = COALESCE(${updates.preferred_currency ?? null}, preferred_currency),
          operating_countries = COALESCE(${updates.operating_countries ?? null}, operating_countries),
          sla_tier = COALESCE(${updates.sla_tier ?? null}, sla_tier),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${clientId}::uuid
        RETURNING *
      `
    } else if (email) {
      // Update by email
      result = await sql`
        UPDATE clients SET
          company_name = COALESCE(${updates.company_name ?? null}, company_name),
          company_email = COALESCE(${updates.company_email ?? null}, company_email),
          website = COALESCE(${updates.website ?? null}, website),
          phone = COALESCE(${updates.phone ?? null}, phone),
          industry = COALESCE(${updates.industry ?? null}, industry),
          company_size = COALESCE(${updates.company_size ?? null}, company_size),
          company_description = COALESCE(${updates.company_description ?? null}, company_description),
          country = COALESCE(${updates.country ?? null}, country),
          billing_address = COALESCE(${updates.billing_address ?? null}, billing_address),
          billing_city = COALESCE(${updates.billing_city ?? null}, billing_city),
          billing_state = COALESCE(${updates.billing_state ?? null}, billing_state),
          billing_postal_code = COALESCE(${updates.billing_postal_code ?? null}, billing_postal_code),
          billing_country = COALESCE(${updates.billing_country ?? null}, billing_country),
          tax_id = COALESCE(${updates.tax_id ?? null}, tax_id),
          vat_number = COALESCE(${updates.vat_number ?? null}, vat_number),
          payment_terms = COALESCE(${updates.payment_terms ?? null}, payment_terms),
          preferred_currency = COALESCE(${updates.preferred_currency ?? null}, preferred_currency),
          operating_countries = COALESCE(${updates.operating_countries ?? null}, operating_countries),
          sla_tier = COALESCE(${updates.sla_tier ?? null}, sla_tier),
          updated_at = CURRENT_TIMESTAMP
        WHERE email = ${email.toLowerCase()}
        RETURNING *
      `
    }

    if (!result || result.length === 0) {
      return NextResponse.json({ success: false, error: 'Company not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, company: result[0] })
  } catch (error: any) {
    console.error('[v0] Error updating company profile:', error)
    return NextResponse.json({ success: false, error: 'Failed to update company profile' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, email, action } = body

    if (!clientId && !email) {
      return NextResponse.json({ success: false, error: 'Client ID or email required' }, { status: 400 })
    }

    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientId || '')
    let result = null

    if (action === 'accept_terms') {
      if (isValidUUID && clientId) {
        result = await sql`
          UPDATE clients SET
            terms_accepted = true,
            terms_accepted_at = CURRENT_TIMESTAMP,
            terms_version = ${body.version || '2.1'},
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ${clientId}::uuid
          RETURNING *
        `
      } else if (email) {
        result = await sql`
          UPDATE clients SET
            terms_accepted = true,
            terms_accepted_at = CURRENT_TIMESTAMP,
            terms_version = ${body.version || '2.1'},
            updated_at = CURRENT_TIMESTAMP
          WHERE email = ${email.toLowerCase()}
          RETURNING *
        `
      }
      return result && result.length > 0 
        ? NextResponse.json({ success: true, company: result[0] })
        : NextResponse.json({ success: false, error: 'Company not found' }, { status: 404 })
    }

    if (action === 'sign_nda') {
      if (isValidUUID && clientId) {
        result = await sql`
          UPDATE clients SET
            nda_signed = true,
            nda_signed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ${clientId}::uuid
          RETURNING *
        `
      } else if (email) {
        result = await sql`
          UPDATE clients SET
            nda_signed = true,
            nda_signed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
          WHERE email = ${email.toLowerCase()}
          RETURNING *
        `
      }
      return result && result.length > 0
        ? NextResponse.json({ success: true, company: result[0] })
        : NextResponse.json({ success: false, error: 'Company not found' }, { status: 404 })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
  } catch (error: any) {
    console.error('[v0] Error processing company action:', error)
    return NextResponse.json({ success: false, error: 'Failed to process action' }, { status: 500 })
  }
}
