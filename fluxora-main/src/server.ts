import './env.js';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { db } from './db.js';
import * as L from './lib.js';
import * as V from './views.js';
import { buildMcp } from './mcp.js';
import { runReminders } from './mailer.js';
import { seed } from './seed.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';
const base = (req: Request) => (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
const sign = (v: string) => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const cookies = (req: Request) => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const setSession = (res: Response, id: number) => res.setHeader('Set-Cookie', `cid=${id}.${sign(String(id))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
const arr = (v: unknown) => ([] as string[]).concat((v as string[]) ?? []);
const back = (res: Response, path: string, k: 'err' | 'msg', m: string) => res.redirect(`${path}${path.includes('?') ? '&' : '?'}${k}=${encodeURIComponent(m)}`);

declare module 'express-serve-static-core' { interface Request { user?: L.User } }
async function auth(req: Request, res: Response, next: NextFunction) {
  const [id, sig] = (cookies(req).cid || '').split('.');
  if (id && sig && sig.length === 64 && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(sign(id)))) {
    try { const u = await L.getUser(Number(id)); if (u) { req.user = u; return next(); } } catch (e) { return next(e); }
  }
  res.redirect('/login');
}
const wrap = (fn: (req: Request, res: Response) => unknown) => async (req: Request, res: Response) => {
  try { await fn(req, res); } catch (e: any) { console.error(e); if (!res.headersSent) res.status(500).send('Something went wrong. Please try again.'); }
};

app.get('/healthz', (_q, r) => { r.json({ ok: true }); });

/* ---------- auth ---------- */
app.get('/login', (req, res) => res.send(V.authPage('login', req.query.err as string)));
app.get('/signup', (req, res) => res.send(V.authPage('signup', req.query.err as string)));
app.post('/login', wrap(async (req, res) => {
  const u = await db.prepare('SELECT * FROM users WHERE email=?').get(String(req.body.email || '').trim().toLowerCase()) as (L.User & { password_hash: string }) | undefined;
  if (!u || !L.verifyPassword(String(req.body.password || ''), u.password_hash)) return back(res, '/login', 'err', 'Email or password is incorrect.');
  setSession(res, u.id); res.redirect('/');
}));
app.post('/signup', wrap(async (req, res) => {
  try { const u = await L.createUser(String(req.body.email || ''), String(req.body.password || '')); setSession(res, u.id); res.redirect('/connect'); }
  catch (e: any) { back(res, '/signup', 'err', e.message); }
}));
app.get('/logout', (_q, res) => { res.setHeader('Set-Cookie', 'cid=; Path=/; Max-Age=0'); res.redirect('/login'); });

/* ---------- owner app ---------- */
app.get('/', auth, wrap(async (req, res) => { const { rows, by } = await L.summary(req.user!.id); res.send(V.listPage(req.user!, rows, by, req.query.msg as string, req.query.currency as string)); void rows; }));
// Private reporting endpoints: all data is scoped to the signed-in owner.
app.get('/insights', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  res.send(V.insightsPage(req.user!, rows, typeof req.query.currency === 'string' ? req.query.currency : undefined));
}));

app.get('/export/invoices.csv', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  const requested = typeof req.query.currency === 'string' ? req.query.currency.trim().toUpperCase() : '';
  if (requested && !/^[A-Z]{3}$/.test(requested)) return res.status(400).send('Invalid currency filter.');
  const filtered = requested ? rows.filter(r => r.inv.currency === requested) : rows;
  // Prevent formula execution when invoice data is opened in Excel or other spreadsheet apps.
  const csv = (value: unknown): string => {
    let str = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(str)) str = "'" + str;
    return '"' + str.replace(/"/g, '""') + '"';
  };
  const header = ['Invoice number','Client','Email','Status','Currency','Due date','Amount','Issued date','Paid date','Notes'];
  const records = filtered.map(({inv,total,status}) => [
    inv.number,inv.client_name,inv.client_email,status,inv.currency,inv.due_date,
    (total/100).toFixed(2),inv.published_at ?? '',inv.paid_at ?? '',inv.notes
  ]);
  const output = '\uFEFF' + [header,...records].map(fields=>fields.map(csv).join(',')).join('\r\n') + '\r\n';
  res.setHeader('Content-Type','text/csv; charset=utf-8');
  res.setHeader('Content-Disposition','attachment; filename="fluxora-invoices-'+(requested||'all')+'-'+L.today()+'.csv"');
  res.setHeader('Cache-Control','no-store');
  return res.send(output);
}));

// Search and notification APIs share the same authenticated invoice scope.
app.get('/api/command', auth, wrap(async (req, res) => {
  const q = String(req.query.q ?? '').trim().toLocaleLowerCase().slice(0,100);
  const nav = [
    {label:'Overview',detail:'Dashboard',href:'/'},
    {label:'Invoices',detail:'Invoice workspace',href:'/invoices'},
    {label:'Insights',detail:'Financial analysis',href:'/insights'},
    {label:'Reminders',detail:'Payment follow-ups',href:'/reminders'},
    {label:'Clients',detail:'Client directory',href:'/clients'},
    {label:'Settings',detail:'Workspace preferences',href:'/settings'},
  ];
  const rows = await L.listInvoices(req.user!.id);
  const invoices = rows.filter(({inv}) => [inv.number,inv.client_name,inv.client_email].some(x=>x.toLocaleLowerCase().includes(q))).slice(0,12)
    .map(({inv,total,status})=>({label:inv.number+' · '+inv.client_name,detail:status+' · '+L.money(total,inv.currency),href:'/invoices/'+inv.id}));
  const pages = nav.filter(x=>x.label.toLowerCase().includes(q)||x.detail.toLowerCase().includes(q));
  res.setHeader('Cache-Control','no-store');
  res.json({items:[...pages,...invoices].slice(0,18)});
}));
app.get('/api/notifications', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  const messages = [
    ...rows.filter(r=>r.status==='overdue').map(r=>({text:r.inv.client_name+' · '+r.inv.number+' is overdue ('+L.money(r.total,r.inv.currency)+')',href:'/invoices/'+r.inv.id,priority:0,date:r.inv.due_date})),
    ...rows.filter(r=>r.status==='sent'&&L.daysBetween(L.today(),r.inv.due_date)<=7).map(r=>({text:r.inv.client_name+' · '+r.inv.number+' is due soon',href:'/invoices/'+r.inv.id,priority:1,date:r.inv.due_date})),
    ...rows.filter(r=>r.status==='draft'&&r.inv.custom_reminder).map(r=>({text:r.inv.number+' has a saved reminder but is still a draft',href:'/invoices/'+r.inv.id,priority:2,date:r.inv.due_date}))
  ].sort((a,b)=>a.priority-b.priority||a.date.localeCompare(b.date)).slice(0,12);
  res.setHeader('Cache-Control','no-store');
  res.json({items:messages});
}));

// Owner-only read-only invoice preview for the live dashboard panel.
app.get('/api/invoices/:id/preview', auth, wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({error:'Invalid invoice'});
  const inv = await L.getInvoice(req.user!.id,id);
  if (!inv) return res.status(404).json({error:'Invoice not found'});
  const items = await L.itemsOf(inv.id);
  const status = L.statusOf(inv);
  res.setHeader('Cache-Control','private, no-store');
  return res.json({
    id:inv.id,number:inv.number,client_name:inv.client_name,client_email:inv.client_email,
    due_date:inv.due_date,issued_date:inv.published_at?.slice(0,10)||null,
    currency:inv.currency,status,total:L.totalCents(items),
    items:items.map(item=>({description:item.description,qty:item.qty,unit_cents:item.unit_cents})),
    edit_url:'/invoices/'+inv.id,public_available:inv.status!=='draft'
  });
}));

app.get('/invoices', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  res.send(V.invoiceWorkspacePage(req.user!, rows));
}));
app.get('/reminders', auth, wrap(async (req, res) => {
  const [rows, history] = await Promise.all([
    L.listInvoices(req.user!.id),
    db.prepare("SELECT e.invoice_id,e.type,e.message,e.created_at,i.number,i.client_name FROM events e JOIN invoices i ON i.id=e.invoice_id WHERE i.user_id=? AND e.type LIKE 'reminder_%' ORDER BY e.id DESC LIMIT 35").all(req.user!.id)
  ]);
  res.send(V.remindersPage(req.user!, rows, String(req.query.view || 'list'), history as V.ReminderHistory[]));
}));
app.get('/clients', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  res.send(V.clientsPage(req.user!, rows));
}));
app.get('/clients/:client', auth, wrap(async (req, res) => {
  const rows = await L.listInvoices(req.user!.id);
  const client = String(req.params.client);
  res.send(V.clientDetailPage(req.user!, rows, client));
}));

app.post('/invoices/new', auth, wrap(async (req, res) => {
  const inv = await L.saveInvoice(req.user!.id, null, { client_name: 'New client', line_items: [{ description: 'Services', qty: 1, unit_price: 0 }] }, 'web');
  res.redirect(`/invoices/${inv.id}`);
}));
app.post('/invoices/:id/duplicate', auth, wrap(async (req, res) => {
  const original = await L.getInvoice(req.user!.id, Number(req.params.id));
  if (!original) return res.status(404).send(V.notFound());
  const items = await L.itemsOf(original.id);
  if (!items.length) return back(res, '/invoices/'+original.id, 'err', 'Add invoice items before duplicating.');
  const copy = await L.saveInvoice(req.user!.id, null, {
    client_name: original.client_name,
    client_email: original.client_email,
    currency: original.currency,
    due_date: original.due_date >= L.today() ? original.due_date : L.addDays(L.today(),14),
    notes: original.notes,
    line_items: items.map(i=>({description:i.description,qty:i.qty,unit_price:i.unit_cents/100}))
  }, 'web');
  await L.logEvent(copy.id,'duplicated','Created from '+original.number+'. Review details before publishing.');
  return back(res,'/invoices/'+copy.id,'msg','Draft duplicated. Review the due date and publish when ready.');
}));
app.get('/invoices/:id', auth, wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).send(V.notFound());
  const inv = await L.getInvoice(req.user!.id, id);
  if (!inv) return res.status(404).send(V.notFound());
  res.send(await V.editorPage(req.user!, inv, base(req), req.query.err as string, req.query.msg as string));
}));
app.post('/invoices/:id', auth, wrap(async (req, res) => {
  const id = Number(req.params.id), path = `/invoices/${id}`;
  try {
    const d = arr(req.body.description), q = arr(req.body.qty), p = arr(req.body.unit_price);
    await L.saveInvoice(req.user!.id, id, {
      client_name: req.body.client_name, client_email: req.body.client_email ?? '', currency: req.body.currency, due_date: req.body.due_date, notes: req.body.notes ?? '',
      line_items: d.map((description, i) => ({ description, qty: Number(q[i]), unit_price: Number(p[i]) })),
    }, 'web');
    back(res, path, 'msg', 'Saved.');
  } catch (e: any) { back(res, path, 'err', e.message); }
}));
const action = (name: string, fn: (uid: number, id: number, req: Request) => Promise<unknown>, ok: string) =>
  app.post(`/invoices/:id/${name}`, auth, wrap(async (req, res) => {
    const id = Number(req.params.id);
    try { await fn(req.user!.id, id, req); back(res, `/invoices/${id}`, 'msg', ok); } catch (e: any) { back(res, `/invoices/${id}`, 'err', e.message); }
  }));
action('publish', (u, id) => L.publishInvoice(u, id), 'Published. Your client can now open the public link.');
action('paid', (u, id) => L.markPaid(u, id), 'Marked as paid.');
action('reminder', (u, id, req) => L.setReminderMessage(u, id, String(req.body.message || '')), 'Reminder message saved.');
app.post('/invoices/:id/delete', auth, wrap(async (req, res) => { await L.deleteInvoice(req.user!.id, Number(req.params.id)); back(res, '/', 'msg', 'Invoice deleted.'); }));
app.get('/connect', auth, (req, res) => res.send(V.connectPage(req.user!, base(req))));
app.post('/connect/rotate', auth, wrap(async (req, res) => { await db.prepare('UPDATE users SET mcp_token=? WHERE id=?').run(L.token(), req.user!.id); res.redirect('/connect'); }));
app.get('/settings', auth, (req, res) => res.send(V.settingsPage(req.user!, req.query.msg as string, req.query.err as string)));
app.post('/settings', auth, wrap(async (req, res) => {
  const name = String(req.body.business_name || '').trim().slice(0, 120);
  if (!name) return back(res, '/settings', 'err', 'Business name is required.');
  await db.prepare('UPDATE users SET business_name=?, payment_instructions=? WHERE id=?').run(name, String(req.body.payment_instructions || '').slice(0, 2000), req.user!.id);
  back(res, '/settings', 'msg', 'Settings saved.');
}));

/* ---------- public invoice ---------- */
app.get('/i/:slug', wrap(async (req, res) => {
  const inv = await L.getBySlug(req.params.slug);
  if (!inv || inv.status === 'draft') return res.status(404).send(V.notFound());
  if (!inv.viewed_at) { await db.prepare("UPDATE invoices SET viewed_at=datetime('now') WHERE id=?").run(inv.id); await L.logEvent(inv.id, 'viewed', 'Client opened the invoice for the first time.'); }
  res.send(await V.publicPage(inv, (await L.getUser(inv.user_id))!));
}));
app.post('/i/:slug/claim', wrap(async (req, res) => {
  const inv = await L.getBySlug(req.params.slug);
  if (!inv || inv.status !== 'sent') return res.redirect(`/i/${req.params.slug}`);
  if (!inv.client_claimed_paid_at) { await db.prepare("UPDATE invoices SET client_claimed_paid_at=datetime('now') WHERE id=?").run(inv.id); await L.logEvent(inv.id, 'client_claimed', 'Client clicked "I\'ve paid this invoice".'); }
  res.redirect(`/i/${inv.slug}`);
}));

/* ---------- cron ---------- */
app.all('/api/cron/reminders', wrap(async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const given = (req.headers.authorization || '').replace('Bearer ', '') || String(req.query.key || '');
  if (!secret || given !== secret) return res.status(401).json({ error: 'unauthorized' });
  res.json(await runReminders(base(req)));
}));

// Owner-only MCP discovery check. Useful when external clients cache an old tool list.
// Never expose the private MCP token or account details in this diagnostic.
app.get('/api/connector-tools', auth, wrap(async (req, res) => {
  const mcp = buildMcp(req.user!, base(req));
  const probe = new Client({ name: 'fluxora-diagnostic', version: '1.0.0' });
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  try {
    await mcp.connect(serverTransport);
    await probe.connect(clientTransport);
    const discovered = (await probe.listTools()).tools.map(t => t.name);
    return res.json({ endpointVersion: 'v2', toolCount: discovered.length, tools: discovered });
  } finally {
    await probe.close().catch(() => {});
    await mcp.close().catch(() => {});
  }
}));

/* ---------- MCP (stateless Streamable HTTP) ---------- */
// Versioned endpoint changes connector identity so MCP clients can refresh tool discovery.
// Legacy /mcp/:token is retained for existing connections.
app.all(['/mcp/:token', '/mcp/v2/:token'], async (req, res) => {
  let user: L.User | undefined;
  try { user = await L.getUserByToken(req.params.token); }
  catch (e) { console.error('MCP auth error', e); return void res.status(503).json({error:'Database temporarily unavailable'}); }
  if (!user) return void res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Invalid connector URL. Copy the current one from the Fluxora "Connect to Claude" page.' }, id: null });
  if (req.method !== 'POST') return void res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed.' }, id: null });
  try {
    const server = buildMcp(user, base(req));
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on('close', () => { transport.close(); server.close(); });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (e) {
    console.error('MCP error', e);
    if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal server error' }, id: null });
  }
});

app.use((_q, res) => res.status(404).send(V.notFound()));

async function start() {
await seed();
const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Fluxora listening on :${port}`);
  // Built-in scheduler: runs hourly while the server is up (reminders are de-duplicated, so extra runs are safe).
  const tick = () => runReminders(process.env.APP_URL || `http://localhost:${port}`).then(r => r.sent + r.logged && console.log('reminders', r)).catch(e => console.error('cron', e));
  setTimeout(tick, 10_000); setInterval(tick, 3_600_000);
});
}
start().catch(e => { console.error('Startup error:', e); process.exit(1); });
