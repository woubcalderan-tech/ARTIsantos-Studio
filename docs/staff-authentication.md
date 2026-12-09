# Staging staff authentication

Admin Central uses Supabase Auth email and password sign-in in staging. A session is restored from tab-scoped storage on reload and refreshed by the Supabase SDK. The login and workspace use the existing Admin Central layout and controls. Sign-out clears the local session and attempts to revoke that session through Supabase Auth. If the revocation request fails, the UI reports that server sign-out could not be confirmed.

A session only starts the authorization check. Admin Central renders its workspace after a successful call to `current_studio_staff_access()` that includes `admin.access`. It rechecks on navigation, session changes, focus, connectivity changes and every 30 seconds. During a check the protected workspace is hidden. A failed check shows a denial or retry screen. The staged dashboard and department paths have no operational data, editing or publication actions.

## Provision the first two accounts

S1.1.1 applied the staging migration and disabled public signup. A Supabase project administrator can follow these steps after receiving separate authorization to create the two permanent accounts. The temporary verification accounts were removed.

1. Open project `artisantos-studio-staging` (`vjgtuxvvoliazdqaqszc`). Under **Authentication → Sign In / Providers**, confirm **Allow new users to sign up** is off and **Email** is enabled. Keep the external delivery and production recovery settings outside this onboarding step.
2. Open **Authentication → Users → Add user → Create new user**. Verify each recipient’s email ownership out of band. Create the Studio Owner and Developer admin separately using their verified email addresses and unique passwords generated in a password manager. Confirm each email only after verifying ownership. Share the initial credential through the approved private channel. Keep passwords and personal addresses out of SQL, files, Git and chat.
3. Copy each user’s Auth UUID and cross-check it against the intended recipient. In the trusted staging SQL Editor, replace the UUID placeholders below. Review the assignment before executing. The insert fails on duplicate memberships so existing access cannot be silently changed.

```sql
insert into studio_private.staff_members (user_id, role, active)
values
  ('<verified-owner-auth-uuid>'::uuid, 'owner', true),
  ('<verified-developer-auth-uuid>'::uuid, 'developer_admin', true)
returning user_id, role, active;
```

4. Verify that the returned rows contain exactly the two intended UUIDs, each with the intended role and `active = true`. Compare their assigned permissions with the matrix below. Have each recipient sign in to the staging Admin Central preview in a separate browser context and confirm that the workspace opens after authorization. [Permission matrix](authorization-architecture.md)

```sql
select staff.user_id, staff.role, staff.active,
       array_agg(mapping.permission order by mapping.permission) as permissions
from studio_private.staff_members as staff
join studio_private.role_permissions as mapping on mapping.role = staff.role
where staff.user_id in ('<verified-owner-auth-uuid>'::uuid, '<verified-developer-auth-uuid>'::uuid)
group by staff.user_id, staff.role, staff.active
order by staff.role;
```

## Disable or recover access

Start deactivation by setting `active = false` for the verified Auth UUID in trusted SQL. Verify that exactly one intended row was changed. The authorization function denies subsequent requests from that user, including older otherwise-valid JWTs. Invalidate that user’s existing Auth sessions through authorized Supabase administration. Have the user sign out if they still have access to their browser. Keep the membership disabled during credential recovery.

For recovery, verify the recipient out of band, reset the credentials and invalidate old Auth sessions through the trusted administrative process. Re-enable the existing membership only after reviewing the intended role and confirming the cleanup. An old session can become usable again if the membership is reactivated before that session is revoked.

The staging implementation includes no self-service recovery or registration. Before production rollout, approve and test MFA enrollment, factor recovery, access-token lifetime, password recovery delivery, redirect allowlists and the production permission matrix. See [Supabase session behavior](https://supabase.com/docs/guides/auth/sessions).
