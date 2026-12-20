# Dollar Rules Finance — Free Deploy Guide (no domain or hosting to buy)

This website runs **completely free** to start:

- **Hosting:** Vercel free plan → you get a free address like
  `dollar-rules-finance.vercel.app`
- **Database:** Turso free plan (waitlist + referral data lives here and
  survives every update)
- **Code:** GitHub free plan → every future change pushed to GitHub
  auto-deploys to Vercel in one click (actually zero clicks — it deploys
  itself)
- **Custom domain later:** when you buy a domain, you connect it in
  Vercel settings in a few clicks. No rebuild, no data loss, the free
  `vercel.app` address keeps working too.

You need three free accounts: **Turso**, **GitHub**, **Vercel**
(sign in to Vercel with GitHub — easiest).

---

## Step 1 — Create the free database (Turso)

1. Go to https://turso.tech and sign up (free).
2. Create a database — name it `dollar-rules-finance`.
3. Open the database and copy two things:
   - the **Database URL** (starts with `libsql://…`)
   - an **Auth Token** (create one in the database's token section)
4. Keep both private. Never paste them into GitHub or chat.

> No tables to create, no SQL to run. The website sets up its own
> database tables automatically the first time someone opens it.

## Step 2 — Put the code on GitHub

1. Go to https://github.com and create a new repository, e.g.
   `dollar-rules-finance` (private is fine).
2. Upload **all files and folders** of this project into it
   (`app/`, `client/`, `server/`, `drizzle/`, `scripts/`, `public/`,
   `package.json`, etc.). Keep the folder structure exactly as-is —
   if folders are dropped, the build fails.
3. Do **not** upload `node_modules`, `.next`, `.env`, or any database
   file. (The included `.gitignore` already excludes them.)

## Step 3 — Deploy on Vercel (free)

1. Go to https://vercel.com, sign in with GitHub.
2. **Add New → Project**, import the `dollar-rules-finance` repository.
3. Before clicking Deploy, open **Environment Variables** and add these
   three (names exactly as written):

   | Name | Value |
   |---|---|
   | `TURSO_DATABASE_URL` | the `libsql://…` URL from Step 1 |
   | `TURSO_AUTH_TOKEN` | the token from Step 1 |
   | `OWNER_ADMIN_KEY` | a long private key **you invent yourself** — this is your owner password for the signups view. There is no preset password anywhere. |

4. Click **Deploy**. In about a minute your site is live at
   `https://<project-name>.vercel.app`.
5. Open the site once — the first visit creates the database tables
   automatically. Then test: join the waitlist with your own email,
   and open **Footer → Owner: waitlist signups** and enter your
   `OWNER_ADMIN_KEY` to see the list.

## Future changes — one click (auto-deploy)

Whenever the website code is updated and pushed to the GitHub
repository, **Vercel rebuilds and publishes it automatically**.
Nothing to re-upload, no hosting panel, no downtime steps. Your
waitlist/referral data stays safe in Turso — deploys never touch it.

## Connecting a custom domain later

When you buy a domain (any registrar):

1. Vercel → your project → **Settings → Domains → Add**.
2. Type the domain and follow the DNS records Vercel shows you
   (add them at your registrar).
3. Done — HTTPS is automatic and free, the site and all data stay
   exactly as they are. The `vercel.app` address keeps working.

## Owner view

- Footer → **Owner: waitlist signups** → enter your `OWNER_ADMIN_KEY`.
- Shows total signups, referral stats, interest filters, CSV export,
  member access-key reset, and entry removal.
- The key is kept only in that browser tab's session. If you forget
  it, change `OWNER_ADMIN_KEY` in Vercel → Settings → Environment
  Variables, then redeploy (Deployments → ⋯ → Redeploy).

## Local development (optional)

```bash
npm install
npm run dev
```

With no environment variables set, it uses a local `local.db` file —
zero setup. Set the three variables in a local `.env` file only if
you want to test against your real Turso database.

## What's inside

- Home, Invest (education + licensed-partner trading waitlist),
  Financial Solutions checklists, 4 calculators, Learn lessons,
  Recommended Tools (partner placeholders with affiliate disclosure),
  Premium section, waitlist with lead intent.
- Single-level referral rewards: personal codes, `?ref=` attribution,
  points, tiers, member dashboard with private access key, public
  leaderboard, duplicate/self-referral protection.
- No real trading, no MLM/downline commissions, no guaranteed-return
  claims. Educational/affiliate/licensed-partner disclaimers are built
  into the pages.
