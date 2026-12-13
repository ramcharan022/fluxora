import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import * as L from './lib.js';

const item = z.object({
  description: z.string().min(1).describe('What the line is for, e.g. "UI design (3 days)"'),
  qty: z.number().positive().describe('Quantity, e.g. 3 (days). Fractions allowed.'),
  unit_price: z.number().min(0).describe('Price per unit in MAJOR currency units, e.g. 400 for ₹400.00. Not cents.'),
});
const status = z.enum(['draft', 'sent', 'overdue', 'paid']);

export function buildMcp(user: L.User, base: string) {
  const s = new McpServer({ name: 'fluxora', version: '1.0.0' });
  const link = (id: number) => `${base}/invoices/${id}`;
  const line = (r: Awaited<ReturnType<typeof L.listInvoices>>[number]) => {
    const i = r.inv, late = r.status === 'overdue' ? ` (${-L.daysBetween(L.today(), i.due_date)} days late)` : '';
    return `#${i.id} ${i.number} | ${i.client_name} | ${L.money(r.total, i.currency)} | ${r.status.toUpperCase()} | due ${i.due_date}${late} | ${link(i.id)}`;
  };
  const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });
  const guard = async (fn: () => Promise<string>) => { try { return text(await fn()); } catch (e: any) { return { isError: true, content: [{ type: 'text' as const, text: `Could not complete that: ${e.message}` }] }; } };
  const recap = async (inv: L.Invoice) => { const it = await L.itemsOf(inv.id); return `${inv.number} for ${inv.client_name}${inv.client_email ? ` <${inv.client_email}>` : ''}: ${it.map(x => `${x.qty} x ${x.description} @ ${L.money(x.unit_cents, inv.currency)}`).join('; ')}. Total ${L.money(L.totalCents(it), inv.currency)}, due ${inv.due_date}.`; };

  s.registerTool('create_invoice', {
    title: 'Create invoice draft',
    description: 'Create a DRAFT invoice for a client. The user reviews/edits it in the Fluxora web app and clicks Publish; nothing is sent to the client until then. Provide either due_date (YYYY-MM-DD) or due_in_days. Prices are in major units (400 = $400).',
    inputSchema: {
      client_name: z.string().min(1).describe('Client or company name'),
      client_email: z.string().email().optional().describe('Client billing email; needed for automatic reminders'),
      line_items: z.array(item).min(1).max(50).describe('One entry per billable line'),
      currency: z.string().length(3).default('INR').describe('ISO 4217 code. Defaults to INR for Indian rupees; explicitly specify another currency only if needed.'),
      due_date: z.string().optional().describe('YYYY-MM-DD. Use this OR due_in_days.'),
      due_in_days: z.number().int().min(0).max(3650).optional().describe('Days from today, e.g. 14 for "net 14".'),
      notes: z.string().optional().describe('Optional note shown on the invoice, e.g. thank-you or scope summary'),
    },
  }, async a => guard(async () => {
    const inv = await L.saveInvoice(user.id, null, a, 'claude');
    return `Draft created. ${await recap(inv)}\nEdit and publish it here: ${link(inv.id)}\nInvoice id: ${inv.id}. It is a draft; the client cannot see it until the user clicks Publish.`;
  }));

  s.registerTool('update_invoice', {
    title: 'Update invoice',
    description: 'Change fields on an existing invoice by id. Only send fields you want to change. If line_items is sent it REPLACES all existing line items.',
    inputSchema: {
      id: z.number().int().describe('Invoice id from create_invoice or list_invoices'),
      client_name: z.string().optional(), client_email: z.string().optional(), currency: z.string().length(3).optional(),
      due_date: z.string().optional().describe('YYYY-MM-DD'), due_in_days: z.number().int().min(0).optional(),
      notes: z.string().optional(), line_items: z.array(item).optional().describe('Replaces all line items'),
    },
  }, async ({ id, ...rest }) => guard(async () => {
    const inv = await L.saveInvoice(user.id, id, rest, 'claude');
    return `Updated. ${await recap(inv)}\nView/edit: ${link(inv.id)}`;
  }));

  s.registerTool('list_invoices', {
    title: 'List invoices',
    description: 'List the user\'s invoices, newest first, optionally filtered by status (draft, sent, overdue, paid). "overdue" means published, unpaid and past its due date.',
    inputSchema: { status: status.optional() },
    annotations: { readOnlyHint: true },
  }, async ({ status }) => guard(async () => {
    const rows = await L.listInvoices(user.id, status);
    return rows.length ? `${rows.length} invoice(s):\n` + rows.map(line).join('\n') : 'No invoices found' + (status ? ` with status "${status}".` : '.');
  }));

  s.registerTool('get_overdue_summary', {
    title: 'Overdue summary',
    description: 'Answers "who hasn\'t paid me?": lists overdue invoices, days late, and total owed per currency, plus total outstanding (not yet due + overdue).',
    inputSchema: {},
    annotations: { readOnlyHint: true },
  }, async () => guard(async () => {
    const { rows, by } = await L.summary(user.id);
    const od = rows.filter(r => r.status === 'overdue').sort((a, b) => a.inv.due_date.localeCompare(b.inv.due_date));
    const totals = Object.entries(by).map(([c, v]) => `${c}: overdue ${L.money(v.overdue, c)}, total outstanding ${L.money(v.outstanding, c)}`).join('\n') || 'Nothing outstanding.';
    return (od.length ? `Overdue invoices:\n${od.map(r => line(r) + (r.inv.client_email ? ` | ${r.inv.client_email}` : '') + (r.inv.custom_reminder ? ' | custom reminder saved' : '')).join('\n')}` : 'No overdue invoices.') + `\n\nTotals:\n${totals}`;
  }));

  s.registerTool('set_reminder_message', {
    title: 'Save custom reminder message',
    description: 'Save the email body Fluxora will use for this invoice\'s automatic reminders (3 days before due, on due date, 7 days after). Write the full polite-but-firm message yourself; do not include the invoice link, it is appended automatically. Send an empty string to go back to the default message.',
    inputSchema: { invoice_id: z.number().int(), message: z.string().max(3000).describe('Plain-text email body, addressed to the client') },
  }, async ({ invoice_id, message }) => guard(async () => {
    await L.setReminderMessage(user.id, invoice_id, message);
    return `Reminder message saved for invoice #${invoice_id}. It will be used for the next scheduled reminder. View: ${link(invoice_id)}`;
  }));

  s.registerTool('publish_invoice', {
    title: 'Publish invoice with explicit confirmation',
    description: 'Publish an existing draft invoice. This makes its public invoice link accessible and activates scheduled payment reminders. Publishing does NOT immediately send an email, but configured reminder automation may send one on a scheduled day. Only use when the user explicitly authorizes publishing this specific invoice. Do not publish a real-client invoice without clear user approval. For assignment demos, use fictional .example client emails.',
    inputSchema: {
      id: z.number().int().positive().describe('Existing draft invoice ID'),
      confirm_publish: z.literal(true).describe('Must be true. User has explicitly approved publishing this invoice and making its link accessible.'),
    },
  }, async ({ id }) => guard(async () => {
    const invoice = await L.getInvoice(user.id, id);
    if (!invoice) throw new Error('Invoice not found.');
    if (invoice.status !== 'draft') throw new Error('Only draft invoices can be published.');
    if (!invoice.client_email.trim()) throw new Error('Add a client billing email before publishing.');
    await L.publishInvoice(user.id, id);
    const updated = (await L.getInvoice(user.id, id))!;
    return `Invoice published. ${await recap(updated)}\nStatus: ${L.statusOf(updated).toUpperCase()}. Public invoice link: ${base}/i/${updated.slug}\nScheduled reminders are now active if an email provider is configured. No email was sent by this tool.`;
  }));

  s.registerTool('mark_paid', {
    title: 'Mark invoice paid',
    description: 'Mark an invoice as paid. This stops all automatic reminders for it.',
    inputSchema: { id: z.number().int() },
  }, async ({ id }) => guard(async () => { const i = await L.markPaid(user.id, id); return `Marked paid. ${await recap(i)}\n${link(i.id)}`; }));

  return s;
}
