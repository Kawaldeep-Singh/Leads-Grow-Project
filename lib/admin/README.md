# Admin setup

The admin panel is available at `/admin`. It requires a persistent MongoDB configured with `MONGODB_URI` and `MONGODB_DB`. The MongoDB user must have read/write permissions on that database. Keep credentials in `.env.local` and never commit them.

Set `ADMIN_LOGIN_EMAIL` to the administrator's email. Run `node scripts/create-admin-hash.cjs` in a private terminal, enter a password of at least 12 characters, and place its resulting `ADMIN_PASSWORD_HASH=...` line in `.env.local`. Restart Next.js after changing environment variables. The script echoes input in the terminal; use a private terminal and do not share its contents.

Email notifications are disabled until enabled in Admin Settings. Lead email uses `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `ADMIN_EMAIL`. Career email uses `CAREERS_SMTP_HOST`, `CAREERS_SMTP_PORT`, `CAREERS_SMTP_USER`, `CAREERS_SMTP_PASS`, `CAREERS_TO`, and `CAREERS_FROM`. Delivery requires valid SMTP credentials. Applications and leads are stored before notification delivery.

The dashboard loads the 200 most recent items in each list; counts are database totals. Existing local JSON data is not imported automatically. Use an authenticated database migration after reviewing old data and backing it up. MongoDB network access must be restricted to the application hosts, and production must use HTTPS.
