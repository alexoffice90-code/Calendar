# Booking Planner — Cloudflare version

A multi-user booking planner. Each person creates their own account and gets
their own private calendar, stored in a real database (Cloudflare D1), so it
works from any device.

## What's in this folder

```
public/index.html        the whole app (frontend) — one file, no build step
functions/                the backend API (Cloudflare Pages Functions)
  _utils.js                shared helpers (auth, password hashing, sessions)
  api/register.js          POST /api/register
  api/login.js              POST /api/login
  api/logout.js             POST /api/logout
  api/me.js                 GET  /api/me         (who am I + my settings)
  api/settings.js            PUT  /api/settings
  api/bookings/index.js       GET/POST /api/bookings
  api/bookings/[id].js         PUT/DELETE /api/bookings/:id
schema.sql                database tables
wrangler.toml              Cloudflare project config
```

Nothing here needs a build step — Pages Functions run the `.js` files
directly, and the frontend is a single static HTML file.

## Deploy steps (about 10 minutes, all free tier)

**1. Install Wrangler (Cloudflare's CLI) and log in**
```
npm install -g wrangler
wrangler login
```
This opens a browser tab to authorize — log in with (or create) a free
Cloudflare account.

**2. Create the database**
```
wrangler d1 create planner-db
```
This prints a `database_id`. Copy it.

**3. Paste the database_id into `wrangler.toml`**
Open `wrangler.toml` and replace `REPLACE_WITH_YOUR_DATABASE_ID` with the id
you just copied.

**4. Create the tables**
```
wrangler d1 execute planner-db --file=./schema.sql --remote
```

**5. Deploy**
```
wrangler pages deploy public --project-name=booking-planner
```
Wrangler will ask to create the Pages project — say yes. When it finishes,
it gives you a live URL like `https://booking-planner.pages.dev`.

**6. Connect the database to the deployed site**

This is the one step that has to be done through the Cloudflare dashboard
(Wrangler can't set it from the CLI on first deploy):
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → your `booking-planner` project
2. **Settings** → **Functions** → **D1 database bindings** → **Add binding**
3. Variable name: `DB`  →  Database: `planner-db`  →  Save
4. Go to **Deployments** and redeploy the latest one (so the binding takes effect) — or just run step 5's deploy command again

That's it — visit your `.pages.dev` URL, sign up, and start using it.

## Using a custom domain

If you already own a domain and want e.g. `planner.yourbusiness.com`:
Pages project → **Custom domains** → **Set up a domain** → follow the DNS
instructions shown (Cloudflare handles the certificate automatically).

## How accounts and data work

- Each sign-up creates a private account (email + password, password
  stored as a salted hash — never in plain text)
- Every booking, category, and target is tied to that account's `user_id`
  in the database — one person can never see another's calendar
- Logging in from a phone or a laptop shows the same data either way,
  since it all lives in the database rather than the browser

## Updating later

Whenever you want to change the app, edit the files and redeploy with:
```
wrangler pages deploy public --project-name=booking-planner
```
Frontend changes only need this. If you change anything in `functions/`,
this same command redeploys those too.

## Costs

Cloudflare Pages, Functions, and D1 all have generous free tiers that
comfortably cover a small business tool like this one (Pages: unlimited
requests; D1: 5GB storage and 5M reads/day free). You won't need to enter a
credit card unless you outgrow the free tier by a wide margin.
