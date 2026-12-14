# Fluxora: deploy to Render with Neon PostgreSQL

Fluxora now stores users, invoices, reminders and MCP tokens in **Neon PostgreSQL**, independently of the Render filesystem. The existing Render Free Web Service can redeploy or restart without erasing the Neon database.

## Step 1: Use your existing Neon project

- Organization: `org-curly-frog-10725866`
- Project: `solitary-king-45650736`
- Branch ID: `br-cool-breeze-bkhztudy` (named `production`)
- Database: `neondb`

Open the [Neon Console](https://console.neon.tech/) and copy the **pooled** PostgreSQL connection string for that exact project, branch and database. The host normally contains `-pooler`. Do not put the password or connection string in GitHub, screenshots or chat.

Fluxora creates its `users`, `invoices`, `items` and `events` tables and indexes automatically before seed data or web requests run. Initialization is safe to repeat and leaves Neon’s `neon_auth` schema unchanged.

## Step 2: Configure Render Web Service

Open [Render](https://dashboard.render.com/) > your existing Fluxora Web Service > **Environment**. Add or update:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Private Neon pooled Postgres URL |
| `SESSION_SECRET` | Strong secret, 64 random hex characters recommended |
| `CRON_SECRET` | Different strong secret, 64 random hex characters recommended |
| `SEED_TEST_ACCOUNT` | `false` |
| `APP_URL` | Your actual Render `https://...onrender.com` URL (optional if Render provides `RENDER_EXTERNAL_URL`) |

Remove the obsolete `DATABASE_PATH` variable if previously configured. It no longer controls storage.

Generate secrets on your own machine:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run twice for two distinct values. Render Blueprint can generate secrets for you, but an existing manually configured Web Service must have them set.

## Step 3: Deploy

Use **Manual Deploy > Deploy latest commit**, or rely on automatic GitHub deployment. Docker installs the PostgreSQL driver and launches with `npm start`. At boot the server connects to Neon before starting to serve requests.

Visit `https://YOUR-RENDER-URL/healthz` and expect:

```json
{"ok":true}
```

At startup, Fluxora uses the `DATABASE_URL` value configured for the Render service, takes a PostgreSQL advisory lock, and applies the idempotent schema before seeding. A missing or malformed `DATABASE_URL` or incorrect Neon connection parameters will stop startup. Never share a URL containing a database password.

## Step 4: Verify persistence

1. Sign up using your own email and password on `/signup`.
2. Create an INR invoice, save and optionally publish it.
3. Refresh the dashboard; confirm the invoice appears.
4. Redeploy the same service, then sign in with the **same** credentials.
5. Verify the invoice, settings, activity log and MCP connector are still present.
6. Reconnect Claude if you previously used a different MCP token or a local SQLite deployment.

**Important:** An old local/Render SQLite database is not migrated automatically. The Neon database is initially empty. Keep an offline backup of SQLite before deleting it, if you need to transfer previous invoices.

## Free tier limitations

Render Free may spin down when idle. Neon maintains persistent storage independently, but the in-process hourly reminder scheduler **does not run while Render is sleeping**. For reliable scheduled reminder delivery, use an always-on worker or external scheduled trigger.

Neon Free has quotas. Protect data with appropriate backups, use one stable production branch, and do not use test cleanup scripts against real billing data.

## Development

Set `DATABASE_URL`, `SESSION_SECRET` and `CRON_SECRET` in local `.env`. Startup initializes the tables before the optional seed runs. Install dependencies and run:

```bash
npm ci
npm run typecheck
npm run dev
```

The app uses the `pg` driver. Use a pooled URL for normal requests; a direct connection is more appropriate for future schema migration tools. Keep both kinds of credentials private.
