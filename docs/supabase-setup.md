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

## Applied staging migration

S1.1.1 applied the single approved migration `20261209160000_staff_authorization.sql`. Run `npx supabase migration list --linked` to verify timestamp `20261209160000` in both the local and remote columns. The migration seeds the permission matrix and leaves account creation to the trusted provisioning process.

Public signup was disabled through the Management API by changing `disable_signup` to `true`. The live settings and a rejected signup request confirmed the change. To inspect it in the Dashboard, open the staging project and go to **Authentication → Sign In / Providers → User Signups**. Confirm **Allow new users to sign up** is off and the Email provider remains enabled. See [Supabase Auth configuration](https://supabase.com/docs/guides/auth/general-configuration).

Future hosted migrations require separate owner approval. Check the linked reference, inspect migration history, and review the full output of `npx supabase db push --linked --dry-run` before applying any newly authorized migration. Permanent onboarding has its own authorization and [staff provisioning steps](staff-authentication.md).
