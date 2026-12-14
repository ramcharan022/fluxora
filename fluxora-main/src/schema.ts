export const schema = `
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  mcp_token TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL DEFAULT '',
  payment_instructions TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS invoices (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  number TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL DEFAULT '',
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  due_date DATE NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid')),
  custom_reminder TEXT NOT NULL DEFAULT '',
  viewed_at TIMESTAMP,
  published_at TIMESTAMP,
  paid_at TIMESTAMP,
  client_claimed_paid_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE TABLE IF NOT EXISTS items (
  id BIGSERIAL PRIMARY KEY,
  invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  qty NUMERIC NOT NULL CHECK (qty > 0),
  unit_cents BIGINT NOT NULL CHECK (unit_cents >= 0)
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE INDEX IF NOT EXISTS invoices_user_id_id_idx ON invoices(user_id, id DESC);
CREATE INDEX IF NOT EXISTS invoices_status_due_date_idx ON invoices(status, due_date);
CREATE INDEX IF NOT EXISTS items_invoice_id_id_idx ON items(invoice_id, id);
CREATE INDEX IF NOT EXISTS events_invoice_id_id_idx ON events(invoice_id, id DESC);
CREATE INDEX IF NOT EXISTS events_invoice_id_type_idx ON events(invoice_id, type);
`;
