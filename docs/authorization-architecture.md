# Staff authorization architecture

`20261209160000_staff_authorization.sql` creates two tables in `studio_private`. `staff_members` links an Auth UUID to one explicitly assigned role and an active flag that defaults to false. `role_permissions` maps the two permitted roles to enumerated permission identifiers. Auth user deletion cascades to the corresponding membership. The schema stores no emails or passwords.

Both tables enable row-level security without client policies. Schema and table privileges are revoked from the API roles, including `service_role`, for these objects. Trusted database administrators provision or change membership and permissions directly.

The sole public entry point is `public.current_studio_staff_access()`. The zero-argument function resolves the authenticated caller, requires an active membership and verifies that the caller’s Auth session row still exists, belongs to that caller and has not passed its explicit expiration. The function returns only the caller’s role and permission identifiers. It uses `SECURITY DEFINER` with an empty search path and qualified object names. Execute privileges are explicitly granted only to `authenticated` among the API roles. User-editable metadata, browser state and client-supplied role names play no part in authorization.

| Permission | Owner | Developer admin |
| --- | --- | --- |
| `admin.access` | Yes | Yes |
| `website.manage` | Yes | Yes |
| `media.manage` | Yes | Yes |
| `content.publish` | Yes | |
| `catalog.manage` | Yes | |
| `orders.manage` | Yes | |
| `finance.read` | Yes | |
| `tax.read` | Yes | |
| `staff.manage` | Yes | |

Only Admin Central access uses these permissions in S1.1. `staff.manage` grants no provisioning capability in the current application. Each future protected API or RLS policy must check fresh database authorization for its operation. The matrix is provisional for staging and remains subject to production owner approval.

S1.1.1 verified the deployed grants and RLS in the staging catalog. Live PostgREST denied direct membership reads, membership creation, role updates and attempts to look up another caller through the RPC. The RPC returned nine permissions for Owner and three for Developer admin. It rejected a previously issued token after membership deactivation or Auth session revocation. [Hosted verification](S1.1-VERIFICATION.md)
