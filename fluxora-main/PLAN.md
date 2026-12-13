# Fluxora: PLAN

**What:** invoicing + payment chasing for freelancers/agencies. The customer's own Claude does the drafting/writing; Fluxora contains **zero AI**.

## Architecture
Single Node 20 service (TypeScript, Express) + SQLite file (better-sqlite3). One process serves:
- Web app (server-rendered HTML): login, invoice list, editor, settings, "Connect to Claude"
- Public invoice page `/i/<slug>` (printable, view-tracking, "I've paid" button)
- MCP server `POST /mcp/<token>` (official `@modelcontextprotocol/sdk`, Streamable HTTP, stateless)
- Reminder scheduler: hourly in-process timer **and** `GET /api/cron/reminders` (secret-protected) for external cron
- Email via Resend REST API (plain `fetch`; optional, falls back to logging)

## Data model
`users(email, password_hash, mcp_token, business_name, payment_instructions)`
`invoices(user_id, slug, number, client_name, client_email, currency, due_date, notes, status draft|sent|paid, custom_reminder, viewed_at, published_at, paid_at, client_claimed_paid_at)`
`items(invoice_id, description, qty, unit_cents)`: money stored as integer cents
`events(invoice_id, type, message, created_at)`: activity timeline; also de-duplicates reminders
"overdue" is *derived* (sent + unpaid + due_date < today), never stored.

## MCP tools
`create_invoice`, `update_invoice`, `list_invoices(status?)`, `get_overdue_summary`, `set_reminder_message`, `mark_paid`. Every write returns a readable confirmation + link to the web editor. Errors are returned as tool errors with plain-language messages.

## Auth
Web: email + password (scrypt), signed HttpOnly cookie. MCP: secret token in the URL path (per user).

## Reminders
3 days before due, on due date, 7 days after. Only for published, unpaid invoices with a client email. Uses the invoice's saved custom message if present. Each kind is sent once (events table).
