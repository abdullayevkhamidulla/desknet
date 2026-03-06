-- Tickets table for the admin ticket management system
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number VARCHAR(20) UNIQUE NOT NULL,
  client_id UUID REFERENCES clients(id),
  
  -- Ticket details
  title VARCHAR(500) NOT NULL,
  description TEXT,
  service_type VARCHAR(50) DEFAULT 'hourly', -- hourly, project, fte, msp, contract
  country VARCHAR(100),
  site_location TEXT,
  
  -- SLA & Priority
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
  sla_hours INTEGER,
  
  -- Status lifecycle
  status VARCHAR(50) DEFAULT 'new',
  -- new, under_review, quotation_prepared, quotation_sent, awaiting_approval,
  -- approved, engineer_assigned, in_progress, completed_pending, completed_approved, cancelled
  
  -- Visibility
  visibility VARCHAR(20) DEFAULT 'internal', -- internal, assigned
  
  -- Coordinator
  coordinator_id UUID REFERENCES users(id),
  
  -- Quotation
  quotation_amount NUMERIC,
  quotation_currency VARCHAR(10) DEFAULT 'USD',
  quotation_notes TEXT,
  quotation_file TEXT,
  
  -- Internal notes (never visible to engineers or clients)
  internal_notes TEXT,
  
  -- Cancellation
  cancelled_by VARCHAR(50), -- client, fixoreit
  cancellation_reason TEXT,
  
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Ticket engineer assignments
CREATE TABLE IF NOT EXISTS ticket_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  engineer_id UUID REFERENCES users(id),
  
  role VARCHAR(20) DEFAULT 'primary', -- primary, secondary
  status VARCHAR(30) DEFAULT 'assigned', -- assigned, checked_in, on_site, completed, removed
  
  -- What the engineer can see
  task_scope TEXT,
  site_contact TEXT,
  
  -- Documents shared with engineer
  shared_documents JSONB DEFAULT '[]',
  
  assigned_by UUID REFERENCES users(id),
  assigned_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  checked_in_at TIMESTAMP WITHOUT TIME ZONE,
  completed_at TIMESTAMP WITHOUT TIME ZONE,
  removed_at TIMESTAMP WITHOUT TIME ZONE,
  removal_reason TEXT
);

-- Ticket audit log
CREATE TABLE IF NOT EXISTS ticket_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  action VARCHAR(100) NOT NULL,
  details TEXT,
  performed_by UUID,
  performed_by_name VARCHAR(200),
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON tickets(priority);
CREATE INDEX IF NOT EXISTS idx_ticket_assignments_ticket_id ON ticket_assignments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_assignments_engineer_id ON ticket_assignments(engineer_id);
CREATE INDEX IF NOT EXISTS idx_ticket_audit_log_ticket_id ON ticket_audit_log(ticket_id);
