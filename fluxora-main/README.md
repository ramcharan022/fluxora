<div align="center">

# ◈ Fluxora

### Keep your cash flowing.

**Modern invoicing, payment tracking, and automated follow-ups. Built to work with Claude through MCP.**

[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MCP](https://img.shields.io/badge/Claude-MCP-7C3AED?style=flat-square)](https://modelcontextprotocol.io/)

[Features](#-features) · [Quick start](#-quick-start) · [Claude integration](#-connect-to-claude) · [Deploy on Render](#-deploy-on-render) · [Architecture](#-architecture)

</div>

---

## ✨ What is Fluxora?

Fluxora helps freelancers and small teams move from **drafting an invoice** to **getting paid**, without losing track of follow-ups.

Create invoices in the web dashboard or ask Claude to draft them using Fluxora's **Model Context Protocol (MCP)** tools. Review and publish the invoice in Fluxora, track its status, and schedule payment reminders.

> **AI stays outside the app.** Claude handles natural-language requests through MCP. Fluxora itself does not call an AI model or require an AI API key.

## 🖥️ The experience

| 💎 Modern dashboard | 🧾 Invoice workspace | ✳️ Claude MCP |
| :--- | :--- | :--- |
| Dark and light themes, glass-inspired cards, financial summaries and charts | Line items, client details, draft review, publication and payment status | Create drafts, update invoices, list records, save reminder text and mark invoices paid |

The interface uses a **dark futuristic / light glass** visual system with bento-style layouts, subtle depth and responsive navigation. Invoice editing remains intentionally straightforward.

## Premium interface: Botanical Ledger

The interface now uses the **Botanical Ledger** design system: warm ivory, deep evergreen and terracotta in light mode, paired with dark forest, warm cream and copper in dark mode. Both themes avoid the usual blue/purple fintech palette, and hover effects, charts, buttons and navigation use the same coordinated color tokens. Switch themes from the top bar. Existing invoice amounts, database tables and MCP behavior remain unchanged.

### Screens and interactions

| Screen | What it does |
| --- | --- |
| **Overview** (`/`) | Financial KPIs, real invoice-value trend, portfolio status donut and reminder overview |
| **Invoice workspace** (`/invoices`) | Search and filter invoices, sort by date/amount/client, inspect a quick-preview drawer, open or export invoices |
| **Live invoice builder** (`/invoices/:id`) | Two-column editor with instant A4-style preview of client, line items, due date and INR totals |
| **Financial insights** (`/insights`) | Recorded monthly collections, status distribution, receivables aging, real top-paying clients and overdue priorities |
| **Reminder center** (`/reminders`) | Timeline or current-month calendar, saved draft messages, processed reminder history and past scheduler dates without recorded follow-ups |
| **Client directory** (`/clients`) | Client cards with paid and outstanding totals, plus individual client invoice history and collection activity |
| **Global search** (`Ctrl+K`) | Search the current account's invoices and client names, or jump between sections |
| **Notification panel** | Shows current overdue, due-soon and inactive draft reminder notices |

The interface also includes skeletons while data is loading, helpful empty states, keyboard-accessible controls, restrained micro-interactions, loading indication during navigation and reduced-motion support.

**Scope notes:** The invoice preview shows unsaved edits; save before publishing. Reminder calendar entries are schedules, not guarantees of delivery; logged actions distinguish skipped from emailed reminders. Financial amounts are grouped by currency, never combined across currencies without exchange rates. The invoice editor's public print feature is unchanged.

## Assignment showcase: new reporting features

Fluxora now includes practical invoicing features beyond simple CRUD:

- **Financial Insights** (`/insights`): a separate analytics page displaying issued revenue, collection rate, receivables aging buckets, highest-value clients and an overdue-priority list. Multi-currency totals are never silently mixed.
- **Private CSV export** (`/export/invoices.csv`): export your own invoices, optionally filtered by currency, using correctly escaped UTF-8 CSV suitable for spreadsheet analysis. No other users' records are exported.
- **Duplicate invoice as draft**: copy an existing invoice's client, notes, currency and line items into a separate draft with a new invoice number, avoiding repeated entry. Past due dates are reset to 14 days from today for review.

**Three-minute evaluation demo:** log in, open **Insights**, show client ranking and aging buckets, download CSV, then open any invoice and click **Duplicate as draft**. Demonstrate the new draft alongside its original. Show how the dashboard distinguishes draft value from issued receivables. No AI API key is needed for these reports; the metrics come directly from the Neon database.


### Claude status management (demo-safe)

The MCP connector provides `publish_invoice` for explicitly approved draft invoices. The tool requires `confirm_publish: true`, the invoice ID, and a client email. **Publishing makes the public invoice page accessible and activates scheduled reminder eligibility**. It does not send an email immediately. Use fictional `.example` addresses for assignment demonstrations, and never publish real client invoices without their owner's clear approval.

The Insights page distinguishes **total invoice portfolio**, **payments recorded**, **published outstanding receivables**, and the **draft pipeline**. Issued collection rate is shown as unavailable when no invoices have actually been published, instead of implying 100% collection from paid-but-unpublished drafts.

## Currency defaults

New invoices use **INR (₹)** by default, including invoices created through Claude. Amounts are formatted with Indian digit grouping, such as ₹1,25,000.00. Existing foreign-currency invoices keep their original currency and values; changing their labels without a real conversion would give incorrect totals.

## 🚀 Features

| Feature | What it does |
| --- | --- |
| **Invoice management** | Create, edit, review and publish invoices with multiple line items |
| **Payment tracking** | Track draft, sent, overdue and paid states |
| **Financial overview** | Display INR totals by default, while keeping historical foreign currencies separate |
| **Client-facing invoices** | Share printable public invoice pages after publishing |
| **Scheduled reminders** | Follow up 3 days before the due date, on the due date, and 7 days after |
| **Custom reminder messages** | Save invoice-specific email wording |
| **Claude integration** | Use six MCP tools with your own Claude account |
| **Themes and responsive layout** | Switch between light and dark modes across desktop and mobile |
| **Activity history** | View invoice events and reminder activity |

**Email note:** Without Resend configuration, reminder activity can be recorded in Fluxora, but emails are **not delivered**.

## ⚡ Quick start

**Requirements:** Node.js **22+**, npm and a Neon PostgreSQL database.

```bash
git clone https://github.com/venkateswara489/fluxora.git
cd fluxora
npm ci
```

Create a local environment file from the template:

**PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to your private Neon **pooled** connection string (hostname typically contains `-pooler`). Generate two unique secrets and paste them into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run the app:

```bash
npm run dev
```

Open **http://localhost:3000**. With `SEED_TEST_ACCOUNT=true`, a demo account may be created on first boot using the seed values in your local `.env`. **Replace the example seed password before exposing the application to the internet.** 

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test:mcp` | Run an MCP integration smoke test |
| `npm start` | Start the app without file watching |

> The MCP smoke test **creates and modifies invoices**. Run it against a demo or disposable account, not production business data.

## ✳️ Connect to Claude

1. Sign in to Fluxora and open **Connect to Claude**.
2. Copy your private MCP endpoint.
3. In Claude, go to **Settings → Connectors → Add custom connector** (if available on your plan).
4. Name it **Fluxora**, paste the endpoint and enable its tools.

Endpoint format:

```text
https://YOUR_DEPLOYED_DOMAIN/mcp/YOUR_PRIVATE_TOKEN
```

### Available MCP tools

| Tool | Purpose |
| --- | --- |
| `create_invoice` | Create a draft invoice |
| `update_invoice` | Update an existing invoice |
| `list_invoices` | Retrieve invoices and filter by status |
| `get_overdue_summary` | Summarize overdue and outstanding balances |
| `set_reminder_message` | Save a customized reminder body |
| `mark_paid` | Mark an invoice as paid |

**Example Claude prompt**

> Create a draft INR invoice for BrightTech Solutions with website development for ₹75,000, design for ₹25,000, and hosting for ₹5,000. Set payment due in 14 days and save a professional reminder. Don't publish it.

Claude can create the draft, but **you review and publish it in Fluxora** before a client can view it.

### Test the remote MCP endpoint

**PowerShell**
```powershell
$env:MCP_URL="https://YOUR_DEPLOYED_DOMAIN/mcp/YOUR_PRIVATE_TOKEN"
npm run test:mcp
```

**macOS / Linux**
```bash
MCP_URL="https://YOUR_DEPLOYED_DOMAIN/mcp/YOUR_PRIVATE_TOKEN" npm run test:mcp
```

Keep the token private and rotate it if it is exposed.

## ☁️ Deploy on Render

Fluxora includes a `Dockerfile` and `render.yaml` for Render Blueprints.

1. Open the [Render Dashboard](https://dashboard.render.com/) and choose **New → Blueprint**.
2. Connect **`venkateswara489/fluxora`**.
3. Review the service and disk configuration, then deploy.
4. Visit `https://YOUR_RENDER_DOMAIN/healthz` and check for `{"ok":true}`.
5. Create your account, open **Connect to Claude**, and replace any temporary tunnel URL in Claude.

**Persistent storage matters:** Fluxora now uses Neon PostgreSQL so the Render Web Service can run on the Free tier without a persistent disk. Set the private `DATABASE_URL` in Render Environment. The service stores data in Neon instead of the ephemeral Render filesystem.

The Neon database starts with **no Fluxora users or invoices**. Existing SQLite accounts and invoices are not automatically migrated. After deployment, Cloudflare Tunnel is no longer needed for the hosted MCP connection.

Read the full [Render deployment guide](RENDER-DEPLOY.md), including migration, configuration and verification steps.

## 🔐 Environment variables

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public application URL used for invoice and MCP links |
| `SESSION_SECRET` | Secret used to sign login sessions |
| `CRON_SECRET` | Protects the reminder cron endpoint |
| `DATABASE_URL` | Private Neon pooled PostgreSQL connection string, required on Render and locally |
| `RESEND_API_KEY` | Optional email delivery API key |
| `EMAIL_FROM` | Verified sending address for real reminder emails |
| `SEED_TEST_ACCOUNT` | Enable or disable first-boot demo seeding |
| `SEED_PASSWORD` | Demo password when seeding is enabled |
| `SEED_MCP_TOKEN` | Optional preconfigured demo MCP token |

Never commit `.env`, your PostgreSQL connection string or MCP tokens. For production, use strong secrets and private account credentials.

## 🧩 Architecture

```text
                   ┌─────────────────────────┐
                   │        Claude           │
                   │  Natural-language tasks │
                   └────────────┬────────────┘
                                │ MCP over HTTPS
                                ▼
┌────────────────────┐   ┌────────────────────────────┐
│  Fluxora Web UI    │──▶│ Node.js + Express          │
│ Dashboard · Editor │   │ Routes · MCP tools · Auth  │
└────────────────────┘   └──────────────┬─────────────┘
                                       │
                             ┌─────────▼───────────┐
                             │ Neon PostgreSQL database     │
                             │ Invoices & activity │
                             └─────────────────────┘
                                       ▲
                             Reminder scheduler
                             + optional Resend email
```

### Repository map

```text
src/
  server.ts     Express app, pages and routes
  views.ts      Server-rendered UI, dashboard and themes
  lib.ts        Shared invoicing and payment logic
  mcp.ts        Claude MCP tools
  db.ts         Neon PostgreSQL connection and query adapter
  mailer.ts     Reminder delivery
  seed.ts       Optional demo data
  env.ts        Environment loading and checks

scripts/
  test-mcp.ts   MCP integration smoke test

Dockerfile      Container setup
render.yaml     Render Blueprint for a free Web Service with Neon storage
```

For implementation details, see [PLAN.md](PLAN.md).

## 🛠️ Tech stack

- **Backend:** Node.js, TypeScript, Express
- **Database:** Neon PostgreSQL with `pg`
- **MCP:** Official Model Context Protocol TypeScript SDK
- **Frontend:** Server-rendered HTML, CSS and JavaScript
- **Email:** Resend REST API (optional)
- **Deployment:** Docker, Render Web Service and Neon

## 📌 Project status

Fluxora is a demonstration project intended for further development. Neon PostgreSQL persists account and invoice data through Render redeployments as long as the same Neon branch and connection URL are retained. **Before using it for live client billing**, verify deployment, authentication, email delivery, data backups and dependency security with `npm audit`. The project does not collect or process card payments.

---

<div align="center">

### ◈ FLUXORA

**Create. Track. Remind. Get paid.**

Built by [Venkateswara Rao](https://github.com/venkateswara489)

</div>
