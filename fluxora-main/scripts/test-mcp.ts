// Usage: MCP_URL=https://your-app/mcp/<token> npm run test:mcp
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
const url = process.env.MCP_URL; if (!url) throw new Error('Set MCP_URL');
const c = new Client({ name: 'smoke', version: '1' });
await c.connect(new StreamableHTTPClientTransport(new URL(url)));
const show = async (name: string, args: any) => { const r: any = await c.callTool({ name, arguments: args }); console.log(`\n# ${name} ${r.isError ? '(ERROR)' : ''}\n` + r.content[0].text); return r.content[0].text as string; };
console.log('tools:', (await c.listTools()).tools.map(t => t.name).join(', '));
const t = await show('create_invoice', { client_name: 'Acme Corp', client_email: 'ap@acme.com', currency: 'USD', due_in_days: 14, line_items: [{ description: 'UI design (3 days)', qty: 3, unit_price: 400 }, { description: 'Hosting', qty: 1, unit_price: 150 }] });
const id = Number(/Invoice id: (\d+)/.exec(t)![1]);
await show('update_invoice', { id, notes: 'Thanks!' });
await show('list_invoices', { status: 'draft' });
await show('get_overdue_summary', {});
await show('set_reminder_message', { invoice_id: id, message: 'Hi Acme team, a polite nudge about our invoice.' });
await show('create_invoice', { client_name: '', line_items: [{ description: 'x', qty: 1, unit_price: 1 }] });
await show('update_invoice', { id: 99999, notes: 'x' });
await show('mark_paid', { id });
await c.close();
