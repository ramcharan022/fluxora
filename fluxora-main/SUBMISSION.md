# Fluxora: submission pack

## 1. Links (fill in after deploy)
- Live app: `https://<your-domain>`  · Test login: `test@chaseit.app` / `ChaseIt#Demo2026!`
- MCP URL: `https://<your-domain>/mcp/<SEED_MCP_TOKEN>` (also shown on the app's **Connect to Claude** page)

## 2. Connect to Claude
1. claude.ai → **Settings → Connectors**
2. **Add custom connector**
3. Name: `Fluxora`. URL: the MCP URL above. Click **Add** (no sign-in step).
4. New chat → enable the Fluxora connector → try: "Create an invoice for Acme Corp (ap@acme.com): 3 days of UI design at $400/day and $150 hosting, due in 14 days."

## 3. No-AI proof (run on the final code)
| Search (src/, scripts/, package.json, .env.example, Dockerfile) | Matches |
|---|---|
| openai / anthropic / claude api / gemini / `sk-` / *_API_KEY names | **0 / 0 / 0 / 0 / 0 / 0** |
| Vendor names in package-lock.json | **0** |

Direct dependencies: `@modelcontextprotocol/sdk` (the protocol only), `express`, `better-sqlite3`, `zod`, `tsx`, `typescript` + type packages. The only external API is Resend (email), called with `fetch`. Re-run: `grep -rniE "openai|anthropic|claude api|gemini|sk-" src scripts package.json .env.example`.

## 4. Unit economics (estimates; check current provider pricing)
| Cost per customer / month | Estimate |
|---|---|
| Hosting (1 small instance ≈ $5-7/mo serves ~500 light users) | ~$0.01-0.02 |
| Database (SQLite on a volume, <$1/mo total) | ~$0.00 |
| Email (avg ~10 invoices × ≤3 reminders = 30 emails; Resend ≈ $20 per 50k) | ~$0.01 |
| **AI cost** | **$0.00** (customer's own Claude plan) |
| **Total** | **< $0.05**, so >99% gross margin on a $9 plan |

**Pricing:** Free: 3 invoices/month. Pro: $9/mo (₹399 in India): unlimited invoices, auto-reminders, custom domain. Agency: $19/mo for 3 seats.

**First 100 customers**
1. Ship the connector and the "invoice via Claude" prompt pack; submit to Claude's connector directory.
2. Post a 60-sec screen recording (chat → invoice → public page) on LinkedIn/X, tagged for freelancers in India/SEA.
3. Answer "how do I chase a late client?" threads on r/freelance, r/graphic_design and r/webdev with the reminder template and a link.
4. Offer 20 founding users free Pro for feedback; get 5 testimonials.
5. Product Hunt launch in week 3; free tool "Late-payment email generator" (just a landing page that opens Claude with a prompt) as an SEO funnel.
6. Partner with 3-5 freelancer communities/newsletters (flat sponsorship or rev-share).

**Milestones (targets, not forecasts)**
- 1 year: 1,500 free users, 150 paying (~$1.4k MRR), Stripe/Razorpay payment links on invoices, recurring invoices, ChatGPT connector.
- 3 years: 40k free users, ~3,000 paying (~$27k MRR / ~$330k ARR), multi-currency tax (GST/VAT), accounting integrations, team plan.

## 5. Video script (5:00)
**0:00-0:45 Founder intro.** "Hi, I'm [NAME]. [BACKGROUND: current role, years of experience, what you've built]. I'm building Fluxora because [PERSONAL REASON, e.g. a freelancer friend waited 90 days for ₹80,000]."
**0:45-1:15 Best work.** "[ONE ACHIEVEMENT + NUMBERS/PROOF, e.g. shipped X that grew Y by Z%; show screenshot]."
**1:15-2:15 Why it wins.** "Freelancers hate invoicing and chasing. Claude can draft an invoice in seconds, but when the chat ends it can't host a public invoice page, see if the client opened it, or email a reminder on day 3, day 0 and day +7. Fluxora does exactly that. No new AI subscription: customers use the Claude they already pay for, and my app has zero AI cost. Real clients open real links and pay real invoices."
**2:15-4:15 Live demo.** (1) In Claude: "Create an invoice for Acme Corp (ap@acme.com): 3 days of UI design at $400/day and $150 hosting, due in 14 days." Show the confirmation + link. (2) Open the draft in Fluxora, change days 3→4, add a note, click **Publish**. (3) Open the public `/i/…` page; return to the timeline to show "Client opened the invoice." (4) Back in Claude: "Which invoices are overdue and what am I owed?" then "Write a polite but firm reminder for the Acme invoice and save it." Show the saved message in the app and the reminder entry in the timeline.
**4:15-5:00 Money.** "Cost to serve a customer is under 5 cents a month, AI cost zero. Free for 3 invoices a month, Pro at $9. First 100 customers via the Claude connector directory, freelancer communities and a Product Hunt launch. One year: 150 paying; three years: about 3,000 paying, ~$330k ARR."
