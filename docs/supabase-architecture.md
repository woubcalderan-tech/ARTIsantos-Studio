# Supabase architecture

The independent storefront and Admin Central share a Supabase client factory and strict public configuration. The storefront and local fixture demo use no persisted Supabase session. Only the independent staging Admin Central build contains the staff adapter, which uses a separate SDK client and tab-scoped storage with URL session detection disabled.

| Environment | Admin Central | Storefront |
| --- | --- | --- |
| Local loopback | Existing fixture demo, editor and Media Library | Existing approved fixture storefront |
| Staging | Supabase Auth plus database authorization for the staff shell | Unavailable state pending real data adapters |
| Production | Access denied | Unavailable state pending real data adapters |
| Pages demo | Existing isolated read-only demonstration | Existing fixture preview |

The adapter implements `StaffAuthorizationService` and reads permissions through the caller-scoped RPC. It uses only the publishable key and the current session’s access token. Trusted provisioning and migration credentials stay outside browser code. A local fixture session grants no staging access.

See [staff authentication](staff-authentication.md), [authorization architecture](authorization-architecture.md), and [Supabase setup](supabase-setup.md).
