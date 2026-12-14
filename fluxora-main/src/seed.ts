import './env.js';
import { db } from './db.js';
import * as L from './lib.js';

export async function seed() {
  await db.initialize();
  if (process.env.SEED_TEST_ACCOUNT === 'false' || (process.env.NODE_ENV === 'production' && process.env.SEED_TEST_ACCOUNT !== 'true')) return;
  const didSeed = await db.transaction(async () => {
    await db.prepare('SELECT pg_advisory_xact_lock(?::bigint)').get('7421904468715323122');
    if (await db.prepare('SELECT 1 FROM users WHERE email=?').get('test@chaseit.app')) return false;
    const u = await L.createUser('test@chaseit.app', process.env.SEED_PASSWORD || 'ChaseIt#Demo2026!', process.env.SEED_MCP_TOKEN || undefined);
    await db.prepare('UPDATE users SET business_name=?, payment_instructions=? WHERE id=?').run('Pixel & Pine Studio',
      'Bank transfer: Pixel & Pine Studio, A/C 0123456789, IFSC DEMO0001234\nUPI: pixelpine@upi\nOr reply to the invoice email and we will send a payment link.', u.id);
    const mk = async (name: string, email: string, due: number, items: [string, number, number][], cur = 'INR', publish = true, paid = false) => {
      const inv = await L.saveInvoice(u.id, null, { client_name: name, client_email: email, currency: cur, due_in_days: Math.max(due, 0), line_items: items.map(([description, qty, unit_price]) => ({ description, qty, unit_price })), notes: 'Thank you for your business!' }, 'web');
      await db.prepare('UPDATE invoices SET due_date=? WHERE id=?').run(L.addDays(L.today(), due), inv.id);
      if (publish) await L.publishInvoice(u.id, inv.id);
      if (paid) await L.markPaid(u.id, inv.id);
    };
    await mk('Globex Ltd', 'billing@globex.example', -12, [['Brand identity design', 1, 85000], ['Logo variations', 1, 12500]]);
    await mk('Initech', 'ap@initech.example', -3, [['Website maintenance (March)', 1, 25000]]);
    await mk('Umbrella Foods Pvt Ltd', 'accounts@umbrella.example', 3, [['Packaging illustrations', 12, 4500]], 'INR');
    await mk('Hooli', 'finance@hooli.example', 20, [['UX audit', 2, 18000]]);
    await mk('Stark Retail', 'pay@stark.example', -30, [['Landing page design', 1, 55000]], 'INR', true, true);
    await mk('Wayne Studios', 'ap@wayne.example', 14, [['Storyboard frames', 20, 1500]], 'INR', false);
    return true;
  })();
  if (didSeed) console.log('Seeded test account test@chaseit.app');
}
if (process.argv[1]?.endsWith('seed.ts')) seed().catch(e => { console.error(e); process.exitCode = 1; });
