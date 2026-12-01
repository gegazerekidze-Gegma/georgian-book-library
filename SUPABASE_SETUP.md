# Supabase setup — Georgian Book Library

This work is being prepared on the `feature/supabase-integration` branch. The live `main` branch is intentionally unchanged while the integration is reviewed.

## 1. Database and Storage policies

1. Open the Supabase project → SQL Editor → New query.
2. Copy the complete contents of [supabase/schema.sql](supabase/schema.sql) into the editor.
3. Run it. It is designed to be re-runnable and configures:
   - the books table and its published-books read rule;
   - administrator-only book management;
   - public read access for `book-covers`, with admin-only writes;
   - admin-only writes for the private `book-files` bucket.

The existing administrator record remains in `public.admin_users`.

## 2. Private PDF/EPUB access

The `book-access` Edge Function signs a private Storage URL for 60 seconds only after it checks that a book is published. It refuses downloads when `download_enabled` is false. The service-role key is read only inside the Edge Function; never put it in browser JavaScript or GitHub.

Deploy it from the Supabase CLI after linking the project:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy book-access --no-verify-jwt
```

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the function runtime. If your project requires explicit secrets, set them with the Supabase secrets command and do not commit them.

## 3. Browser configuration

The browser should use only the Project URL and Publishable key (`sb_publishable_...`). These are public client settings, not secrets. The database and Storage RLS policies remain the security boundary.

Do not use `sb_secret_...`, `service_role`, or the database password in frontend code, Vercel client-side variables, or GitHub.

## 4. Current integration status

The existing frontend is static HTML/CSS/JavaScript. It does not become a Next.js app simply by selecting Next.js in the Supabase Connect dialog. Keep Vercel configured as a static/Other project unless the code is deliberately migrated to a framework.

The database and storage need the SQL policies above before connecting frontend CRUD. The admin UI must use Supabase Auth and verify membership in `admin_users`; hiding the admin button is not a security control.
