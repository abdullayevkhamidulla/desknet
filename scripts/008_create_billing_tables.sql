-- Billing Tables for FixoreIT Client Portal
-- Covers: Billing Advice, Invoices, Invoice Statuses, Billing History

-- Monthly Billing Advice table
CREATE TABLE IF NOT EXISTS billing_advice (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
  title VARCHAR(255) NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, approved, disputed, revised
  approved_by VARCHAR(255),
  approved_at TIMESTAMP,
  notes TEXT,
  line_items JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  billing_advice_id UUID REFERENCES billing_advice(id) ON DELETE SET NULL,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'issued', -- issued, paid, overdue, cancelled, credited
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  paid_date DATE,
  payment_method VARCHAR(50),
  payment_reference VARCHAR(100),
  line_items JSONB DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Billing history / audit log
CREATE TABLE IF NOT EXISTS billing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
  billing_advice_id UUID REFERENCES billing_advice(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL, -- invoice_issued, payment_received, advice_approved, advice_disputed, etc.
  description TEXT NOT NULL,
  amount DECIMAL(12,2),
  currency VARCHAR(3) DEFAULT 'USD',
  performed_by VARCHAR(255),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_billing_advice_client ON billing_advice(client_id);
CREATE INDEX IF NOT EXISTS idx_billing_advice_month ON billing_advice(month);
CREATE INDEX IF NOT EXISTS idx_invoices_client ON invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices(due_date);
CREATE INDEX IF NOT EXISTS idx_billing_history_client ON billing_history(client_id);
CREATE INDEX IF NOT EXISTS idx_billing_history_created ON billing_history(created_at);
