# Supabase foundation

Both Vite applications share a browser client factory. The baseline client uses a public key with session persistence, refreshing and URL session detection disabled. S1.1 adds a dedicated authenticated client exclusively to staging Admin Central. The existing catalog, homepage and admin fixture adapters remain the local development data source. See [Supabase architecture](../docs/supabase-architecture.md).

| Environment | Selection | Behavior |
| --- | --- | --- |
| Local development | Run `npm run dev:all` with the selector unset, or set `VITE_STUDIO_ENV=local` for Vite development | Loopback development uses deterministic fixtures and keeps the editor and Media Library. The Supabase client is optional. The supplied `.env.local` pair targets staging for connection checks. A local CLI API URL and its publishable key can be used for local stack work. |
| Staging | Set `VITE_STUDIO_ENV=staging` and run `npm run build:all` or either independent build | Requires the publishable key and `https://vjgtuxvvoliazdqaqszc.supabase.co` for `artisantos-studio-staging` in `us-west-1`. The storefront shows the unavailable state until published data adapters exist. Admin Central requires a real staff session and database authorization. |
| Future production | Set `VITE_STUDIO_ENV=production` and provide the approved production project URL and publishable key in the build environment | Requires a distinct hosted project. An independent build without an explicit selector produces an unconfigured, fail-closed package and ignores the local connection pair. |
| Existing Pages demo | Run `npm run build:pages` | Keeps the intentional fixture-backed preview and read-only admin demo independent of Supabase configuration. |

Use blank placeholders in the tracked `.env.example`. Vite build inputs can be set in the shell or in ignored mode-specific files. The existing independent build commands use the `storefront` and `admin` Vite modes. The environment selector is independent of those modes. All `VITE_` values are public. Keep privileged Supabase keys, management tokens and database credentials in trusted server or CLI environments.

## Local CLI and migrations

Run `npm ci` and `npx supabase --version` from the repository root. The pinned CLI generated `supabase/config.toml`. Migration execution is enabled and seed execution is disabled. With Docker running, use `npx supabase start` and `npx supabase migration list --local` to check the local stack. See the [S1.1 setup and approval gate](../docs/supabase-setup.md) for the staff migration.

For approved schema work, create SQL with `npx supabase migration new <description>`, commit it under `supabase/migrations`, and test it with the local stack before requesting approval for a hosted migration. Local CLI cache and link state are ignored.

Public staging verification runs with `node scripts/verify-supabase-staging.mjs` using the pair in `.env.local`. It checks public settings, a read of an absent table through PostgREST, and an invalid-key control. It performs no writes and requires only the publishable key.

If an authorized owner needs remote CLI access, run these commands in a local terminal and complete the browser login prompt. Enter any database password directly in the CLI prompt.

```powershell
npx supabase login
npx supabase link --project-ref vjgtuxvvoliazdqaqszc
```

Hosted migration commands require separate owner approval. See the [Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction).
