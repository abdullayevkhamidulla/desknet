import { neon } from '@neondatabase/serverless'

const getConnectionString = () => {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL
}

async function initializeDatabase() {
  try {
    const connStr = getConnectionString()
    if (!connStr) {
      console.error('No database connection string found')
      process.exit(1)
    }

    const sql = neon(connStr)
    console.log('Starting database initialization...')

    // Create tickets table
    await sql`CREATE TABLE IF NOT EXISTS tickets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ticket_number VARCHAR(20) UNIQUE,
      client_id UUID,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      service_type VARCHAR(50) DEFAULT 'hourly',
      country VARCHAR(100),
      site_location VARCHAR(255),
      priority VARCHAR(50) DEFAULT 'medium',
      sla_hours INTEGER,
      coordinator_id UUID,
      status VARCHAR(50) DEFAULT 'new',
      visibility VARCHAR(50) DEFAULT 'internal',
      quotation_amount DECIMAL(10,2),
      quotation_currency VARCHAR(10) DEFAULT 'USD',
      quotation_notes TEXT,
      quotation_file VARCHAR(255),
      internal_notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
    console.log('✓ Tickets table created')

    // Create ticket_assignments table
    await sql`CREATE TABLE IF NOT EXISTS ticket_assignments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      engineer_id UUID NOT NULL,
      role VARCHAR(50) DEFAULT 'primary',
      task_scope TEXT,
      site_contact VARCHAR(255),
      assigned_by UUID,
      status VARCHAR(50) DEFAULT 'active',
      removal_reason TEXT,
      removed_at TIMESTAMP,
      assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
    console.log('✓ Ticket assignments table created')

    // Create ticket_audit_log table
    await sql`CREATE TABLE IF NOT EXISTS ticket_audit_log (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      action VARCHAR(255),
      details TEXT,
      performed_by_name VARCHAR(255),
      changed_by UUID,
      changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
    console.log('✓ Ticket audit log table created')

    // Add account_status column to clients if it doesn't exist
    try {
      await sql`ALTER TABLE clients ADD COLUMN IF NOT EXISTS account_status VARCHAR(50) DEFAULT 'active'`
      console.log('✓ Account status column added to clients')
    } catch (e) {
      console.log('✓ Account status column already exists or clients table missing')
    }

    console.log('Database initialization completed successfully!')
  } catch (error) {
    console.error('Database initialization failed:', error)
    process.exit(1)
  }
}

initializeDatabase()
