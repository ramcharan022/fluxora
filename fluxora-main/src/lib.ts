import crypto from 'node:crypto';
import { db } from './db.js';

export type User = { id: number; email: string; mcp_token: string; business_name: string; payment_instructions: string };
export type Invoice = {
  id: number; user_id: number; slug: string; number: string; client_name: string; client_email: string;
  currency: string; due_date: string; notes: string; status: 'draft' | 'sent' | 'paid'; custom_reminder: string;
  viewed_at: string | null; published_at: string | null; paid_at: string | null; client_claimed_paid_at: string | null; created_at: string;
};
export type Item = { id: number; invoice_id: number; description: string; qty: number; unit_cents: number };
export type Status = 'draft' | 'sent' | 'overdue' | 'paid';
export type Input = {
  client_name?: string; client_email?: string; currency?: string; due_date?: string; due_in_days?: number; notes?: string;
  line_items?: { description: string; qty: number; unit_price: number }[];
};

/* ---------- helpers ---------- */
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export function money(cents: number, cur: string) {
  try { return new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: cur }).format(cents / 100); }
  catch { return `${cur} ${(cents / 100).toFixed(2)}`; }
}
export const token = (n = 24) => crypto.randomBytes(n).toString('hex');
export function hashPassword(pw: string) { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex'); }
export function verifyPassword(pw: string, stored: string) {
  const [salt, h] = stored.split(':'); if (!salt || !h) return false;
  const a = Buffer.from(h, 'hex'), b = crypto.scryptSync(pw, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export const statusOf = (i: Invoice): Status => i.status === 'paid' ? 'paid' : i.status === 'draft' ? 'draft' : i.due_date < today() ? 'overdue' : 'sent';
export const itemsOf = async (id: number): Promise<Item[]> => await db.prepare('SELECT * FROM items WHERE invoice_id=? ORDER BY id').all(id) as Item[];
export const totalCents = (items: Item[]) => items.reduce((s, i) => s + Math.round(i.qty * i.unit_cents), 0);
export const eventsOf = async (id: number) => await db.prepare('SELECT * FROM events WHERE invoice_id=? ORDER BY id DESC').all(id) as { type: string; message: string; created_at: string }[];
export const logEvent = async (invoiceId: number, type: string, message: string) => await db.prepare('INSERT INTO events(invoice_id,type,message) VALUES (?,?,?)').run(invoiceId, type, message);
export const getUserByToken = async (t: string): Promise<User | undefined> => await db.prepare('SELECT * FROM users WHERE mcp_token=?').get(t) as User | undefined;
export const getUser = async (id: number): Promise<User | undefined> => await db.prepare('SELECT * FROM users WHERE id=?').get(id) as User | undefined;
export async function getInvoice(userId: number, id: number): Promise<Invoice | undefined> {
  return await db.prepare('SELECT * FROM invoices WHERE id=? AND user_id=?').get(id, userId) as Invoice | undefined;
}
export const getBySlug = async (slug: string): Promise<Invoice | undefined> => await db.prepare('SELECT * FROM invoices WHERE slug=?').get(slug) as Invoice | undefined;

export async function createUser(email: string, password: string, mcpToken?: string) {
  email = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  const r = await db.prepare('INSERT INTO users(email,password_hash,mcp_token,business_name) VALUES (?,?,?,?) RETURNING id')
    .get(email, hashPassword(password), mcpToken || token(), email.split('@')[0]);
  return (await getUser(Number(r.id)))!;
}

/* ---------- validation ---------- */
function clean(inp: Input, creating: boolean) {
  const out: Record<string, any> = {};
  if (inp.client_name !== undefined || creating) {
    const v = (inp.client_name ?? '').trim();
    if (!v) throw new Error('Client name is required.');
    if (v.length > 200) throw new Error('Client name is too long (max 200 characters).');
    out.client_name = v;
  }
  if (inp.client_email !== undefined) {
    const v = inp.client_email.trim();
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new Error(`"${v}" is not a valid client email.`);
    out.client_email = v;
  }
  if (inp.currency !== undefined || creating) {
    const v = (inp.currency ?? 'INR').trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(v)) throw new Error('Currency must be a valid 3-letter code such as INR, USD or SGD.');
    try { new Intl.NumberFormat(v === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: v }); } catch { throw new Error(`Unknown currency code "${v}".`); }
    out.currency = v;
  }
  if (inp.due_date !== undefined) {
    if (!validDate(inp.due_date)) throw new Error('Due date must be a real date in YYYY-MM-DD format.');
    out.due_date = inp.due_date;
  } else if (inp.due_in_days !== undefined) {
    if (!Number.isFinite(inp.due_in_days) || inp.due_in_days < 0 || inp.due_in_days > 3650) throw new Error('due_in_days must be between 0 and 3650.');
    out.due_date = addDays(today(), Math.round(inp.due_in_days));
  } else if (creating) out.due_date = addDays(today(), 14);
  if (inp.notes !== undefined) {
    if (inp.notes.length > 5000) throw new Error('Notes are too long (max 5000 characters).');
    out.notes = inp.notes;
  }
  if (inp.line_items !== undefined) {
    const li = inp.line_items;
    if (li.length > 50) throw new Error('An invoice can have at most 50 line items.');
    if (creating && li.length === 0) throw new Error('Add at least one line item.');
    out.items = li.map((x, n) => {
      const d = (x.description ?? '').trim();
      if (!d) throw new Error(`Line item ${n + 1}: description is required.`);
      if (!Number.isFinite(x.qty) || x.qty <= 0 || x.qty > 1e6) throw new Error(`Line item ${n + 1}: quantity must be a positive number.`);
      if (!Number.isFinite(x.unit_price) || x.unit_price < 0 || x.unit_price > 1e9) throw new Error(`Line item ${n + 1}: unit price must be zero or more.`);
      return { description: d.slice(0, 500), qty: x.qty, unit_cents: Math.round(x.unit_price * 100) };
    });
  } else if (creating) throw new Error('Add at least one line item.');
  return out;
}

/* ---------- operations (shared by web UI and MCP) ---------- */
export async function saveInvoice(userId: number, id: number | null, inp: Input, via: 'web' | 'claude'): Promise<Invoice> {
  const c = clean(inp, id === null);
  const who = via === 'claude' ? 'Claude' : 'You';
  return db.transaction(async () => {
    let inv: Invoice;
    if (id === null) {
      // Serialize invoice numbering for this owner within the transaction.
      await db.prepare('SELECT pg_advisory_xact_lock(?)').get(userId);
      const n = (await db.prepare('SELECT COUNT(*) n FROM invoices WHERE user_id=?').get(userId) as { n: number }).n + 1;
      const r = await db.prepare('INSERT INTO invoices(user_id,slug,number,client_name,client_email,currency,due_date,notes) VALUES (?,?,?,?,?,?,?,?)')
        .run(userId, token(8), 'INV-' + String(n).padStart(4, '0'), c.client_name, c.client_email ?? '', c.currency, c.due_date, c.notes ?? '');
      inv = (await getInvoice(userId, Number(r.lastInsertRowid)))!;
      await logEvent(inv.id, 'created', `${who} created this draft${via === 'claude' ? ' via the Claude connector' : ''}.`);
    } else {
      const ex = await getInvoice(userId, id);
      if (!ex) throw new Error(`Invoice #${id} was not found.`);
      const cols = ['client_name', 'client_email', 'currency', 'due_date', 'notes'].filter(k => k in c);
      if (cols.length) await db.prepare(`UPDATE invoices SET ${cols.map((k, i) => k + '=$' + (i + 1)).join(',')} WHERE id=$${cols.length + 1}`).run(...cols.map(k => c[k]), id);
      inv = (await getInvoice(userId, id))!;
      await logEvent(id, 'edited', `${who} edited the invoice.`);
    }
    if (c.items) {
      await db.prepare('DELETE FROM items WHERE invoice_id=?').run(inv.id);
      const ins = db.prepare('INSERT INTO items(invoice_id,description,qty,unit_cents) VALUES (?,?,?,?)');
      for (const x of c.items) await ins.run(inv.id, x.description, x.qty, x.unit_cents);
    }
    return (await getInvoice(userId, inv.id))!;
  })();
}

export async function publishInvoice(userId: number, id: number) {
  const inv = await getInvoice(userId, id); if (!inv) throw new Error('Invoice not found.');
  if (inv.status !== 'draft') throw new Error('This invoice is already published.');
  if (!inv.client_name.trim()) throw new Error('Add a client name before publishing.');
  if ((await itemsOf(id)).length === 0) throw new Error('Add at least one line item before publishing.');
  await db.prepare("UPDATE invoices SET status='sent', published_at=datetime('now') WHERE id=?").run(id);
  await logEvent(id, 'published', 'Invoice published. The public link is now live.');
}

export async function markPaid(userId: number, id: number) {
  const inv = await getInvoice(userId, id); if (!inv) throw new Error(`Invoice #${id} was not found.`);
  if (inv.status === 'paid') return inv;
  await db.prepare("UPDATE invoices SET status='paid', paid_at=datetime('now') WHERE id=?").run(id);
  await logEvent(id, 'paid', 'Marked as paid. Automatic reminders stopped.');
  return (await getInvoice(userId, id))!;
}

export async function setReminderMessage(userId: number, id: number, message: string) {
  const inv = await getInvoice(userId, id); if (!inv) throw new Error(`Invoice #${id} was not found.`);
  if (message.length > 3000) throw new Error('Reminder message is too long (max 3000 characters).');
  await db.prepare('UPDATE invoices SET custom_reminder=? WHERE id=?').run(message.trim(), id);
  await logEvent(id, 'reminder_message', message.trim() ? 'Custom reminder message saved. It will be used in the next automatic reminder.' : 'Custom reminder message cleared.');
}

export async function deleteInvoice(userId: number, id: number) {
  await db.prepare('DELETE FROM invoices WHERE id=? AND user_id=?').run(id, userId);
}

export async function listInvoices(userId: number, status?: Status) {
  const rows = await db.prepare('SELECT * FROM invoices WHERE user_id=? ORDER BY id DESC').all(userId) as Invoice[];
  const enriched = await Promise.all(rows.map(async i => {
    const items = await itemsOf(i.id);
    return { inv: i, items, total: totalCents(items), status: statusOf(i) };
  }));
  return enriched.filter(r => !status || r.status === status);
}

export async function summary(userId: number) {
  const rows = await listInvoices(userId);
  const by: Record<string, { outstanding: number; overdue: number }> = {};
  for (const r of rows) {
    if (r.status !== 'sent' && r.status !== 'overdue') continue;
    const b = (by[r.inv.currency] ??= { outstanding: 0, overdue: 0 });
    b.outstanding += r.total; if (r.status === 'overdue') b.overdue += r.total;
  }
  return { rows, by };
}
