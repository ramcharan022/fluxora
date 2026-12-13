import { db } from './db.js';
import { Invoice, itemsOf, totalCents, money, logEvent, daysBetween, today, esc } from './lib.js';

export async function sendEmail(to: string, subject: string, text: string, replyTo?: string): Promise<'sent' | 'skipped'> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 'skipped';
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55;color:#14213d;white-space:pre-wrap">${esc(text)}</div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Fluxora <onboarding@resend.dev>', to: [to], subject, text, html, reply_to: replyTo })
  });
  if (!r.ok) throw new Error(`Email provider error ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return 'sent';
}

type Kind = 'before' | 'due' | 'late';
function kindFor(days: number): Kind | null { return days === 3 ? 'before' : days === 0 ? 'due' : days === -7 ? 'late' : null; }

export async function runReminders(base: string) {
  const rows = await db.prepare(`SELECT i.*, u.email AS owner_email, u.business_name AS biz FROM invoices i JOIN users u ON u.id=i.user_id
    WHERE i.status='sent' AND i.client_email <> ''`).all() as (Invoice & { owner_email: string; biz: string })[];
  const result = { checked: rows.length, sent: 0, logged: 0, errors: 0 };
  for (const inv of rows) {
    const days = daysBetween(today(), inv.due_date);
    const kind = kindFor(days); if (!kind) continue;
    const already = await db.prepare('SELECT 1 FROM events WHERE invoice_id=? AND type=?').get(inv.id, 'reminder_' + kind);
    if (already) continue;
    const total = money(totalCents(await itemsOf(inv.id)), inv.currency);
    const link = `${base}/i/${inv.slug}`;
    const when = kind === 'before' ? `is due in 3 days (${inv.due_date})` : kind === 'due' ? 'is due today' : 'is now 7 days overdue';
    const subject = kind === 'late' ? `Overdue: invoice ${inv.number} from ${inv.biz}` : `Reminder: invoice ${inv.number} ${kind === 'due' ? 'is due today' : 'is due in 3 days'}`;
    const body = (inv.custom_reminder ? inv.custom_reminder + '\n\n' : `Hi ${inv.client_name},\n\nA friendly reminder that invoice ${inv.number} for ${total} ${when}.\n\n`)
      + `View invoice and payment details: ${link}\n\nThanks,\n${inv.biz}`;
    try {
      const res = await sendEmail(inv.client_email, subject, body, inv.owner_email);
      await logEvent(inv.id, 'reminder_' + kind, res === 'sent' ? `Reminder emailed to ${inv.client_email} (${when}).` : `Reminder due for ${inv.client_email} (${when}) — not emailed: no email provider configured.`);
      res === 'sent' ? result.sent++ : result.logged++;
    } catch (e: any) {
      result.errors++; await logEvent(inv.id, 'reminder_error', `Reminder failed: ${e.message}`);
    }
  }
  return result;
}
