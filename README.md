# Payroll to Gold - Vercel + Supabase

This is the Vercel-compatible version of the Payroll to Gold dashboard.
The old PHP/MySQL files are replaced by static HTML + Vercel Node.js API functions + Supabase Postgres.

## Deploy
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase.sql`.
3. In Vercel, import/upload this project folder.
4. Add Environment Variables in Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (keep secret; server-side only)
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET` (long random string)
5. Deploy, then open `/login.html`.

Do not expose the Supabase service role key in frontend HTML. Use a strong admin password and session secret.
The dashboard contains prospect/employee data; only enter data you are authorized to store and avoid sensitive personal identifiers.
