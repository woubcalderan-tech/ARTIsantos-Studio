# Supabase setup and migration approval

The designated staging project is `artisantos-studio-staging` (`vjgtuxvvoliazdqaqszc`) in `us-west-1`. Check that `supabase/.temp/project-ref` and `npx supabase projects list` both identify that project before linked operations. Use the existing CLI session if it works. See [the baseline configuration and CLI documentation](../supabase/README.md).

## Local previews

- Run `npm run dev:all` for the fixture storefront at `http://127.0.0.1:5190/` and fixture Admin Central at `http://127.0.0.1:5191/login`.
- In a separate PowerShell terminal, set `$env:VITE_STUDIO_ENV = 'staging'` and run `npm run dev:admin` at `http://127.0.0.1:5191/login`. Stop the fixture Admin server first if port 5191 is in use. Real staff verification requires the staged migration plus approved accounts.
- To run the staging browser tests using intercepted Auth and Data API responses, set `VITE_STUDIO_ENV=staging` in PowerShell as above and use the configured public connection pair from `.env.local`. Run the following commands.

```powershell
npx vite build --config vite.admin.config.ts --mode admin --outDir dist/admin-staging
npx playwright test --config playwright.staff.config.ts
```

For the isolated SQL assertions, install the tested PGlite version in a temporary directory with `npm install --prefix <temporary-directory> @electric-sql/pglite@0.6.3`. Run `node scripts/verify-staff-authorization.mjs <temporary-directory>/node_modules/@electric-sql/pglite/dist/index.js`. This executes the real migration and grants against disposable PostgreSQL with minimal compatibility objects for Supabase Auth. Hosted Auth, JWT validation and the PostgREST gateway require separate staging checks.

## Hosted approval gate

1. Check the linked reference and run `npx supabase migration list --linked` and `npx supabase db push --linked --dry-run`. The expected plan contains only `20261209160000_staff_authorization.sql`. Stop if the plan changes.
2. Obtain explicit owner approval to apply that file to the designated staging project.
3. After approval, run `npx supabase db push --linked` and review the interactive selection. Verify the migration history and RPC grants, then follow the separate [staff provisioning approval and steps](staff-authentication.md).
4. Verify live browser sign-in, refresh, logout, anonymous/non-staff access, direct API grants, developer/owner permission differences and deactivation with an older session. Record the results before advancing.

The migration records the permission matrix and creates no Auth users. It seeds no staff memberships.
