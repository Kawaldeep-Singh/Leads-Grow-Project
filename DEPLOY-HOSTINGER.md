# Deploying to Hostinger (Node.js web app)

This site is a Next.js app with API routes (forms, careers upload, newsletter, admin),
so it must run as a **Node.js web app**, not as static files in `public_html`.

## 1. Create the app in hPanel

Websites → Add website → **Node.js Apps**. Choose either:

- **Import from GitHub** (this repository, branch `main`), or
- **Upload files** — upload `leadsgrow-hostinger.zip` (source only, no `node_modules` / `.next`).

Build settings:

| Setting         | Value            |
|-----------------|------------------|
| Framework       | Next.js          |
| Node.js version | 20.x or 22.x     |
| Install command | `npm install`    |
| Build command   | `npm run build`  |
| Start command   | `npm start`      |

`npm start` runs `next start`, which listens on the `PORT` Hostinger provides.

## 2. Environment variables

Add these in the app's **Environment variables** panel (values from your local `.env.local`,
never commit them):

- `MONGODB_URI`, `MONGODB_DB`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL`
- `CAREERS_SMTP_HOST`, `CAREERS_SMTP_PORT`, `CAREERS_SMTP_USER`, `CAREERS_SMTP_PASS`, `CAREERS_TO`, `CAREERS_FROM`
- `ADMIN_LOGIN_EMAIL`, `ADMIN_PASSWORD_HASH`
- `NEXT_PUBLIC_GOOGLE_MAP_EMBED_URL` (optional; set **before** building, it is baked into the pages)

If MongoDB is Atlas, allow the Hostinger server's IP in Atlas → Network Access.

## 3. Check

After deploy, open `https://<your-domain>/api/health` — it should respond OK — then submit
a test lead on `/contact` and confirm it appears in `/admin`.
