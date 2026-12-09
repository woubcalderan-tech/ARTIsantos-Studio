# Staging staff authentication

Admin Central uses Supabase Auth email and password sign-in in staging. A session is restored from tab-scoped storage on reload and refreshed by the Supabase SDK. The login and workspace use the existing Admin Central layout and controls. Sign-out clears the local session and attempts to revoke that session through Supabase Auth. If the revocation request fails, the UI reports that server sign-out could not be confirmed.

A session only starts the authorization check. Admin Central renders its workspace after a successful call to `current_studio_staff_access()` that includes `admin.access`. It rechecks on navigation, session changes, focus, connectivity changes and every 30 seconds. During a check the protected workspace is hidden. A failed check shows a denial or retry screen. The staged dashboard and department paths have no operational data, editing or publication actions.

## Provision the first two accounts

Complete these steps only after approval to apply the migration and separate authorization to create accounts. A Supabase project administrator performs the steps in the designated staging project.

1. In the staging Auth settings, verify that email/password sign-in is available and that public account signup is disabled before provisioning. Keep external delivery and production recovery redirects disabled.
2. In **Authentication → Users**, create a distinct account for each authorized recipient. Verify the recipient’s email ownership through the agreed private process. If a temporary password is required, generate a unique random password through an approved password manager and deliver it privately. Keep passwords and personal addresses out of SQL, files, Git and chat.
3. Copy each user’s Auth UUID and cross-check it against the intended recipient. In the trusted staging SQL Editor, replace the UUID placeholders below. Review the assignment before executing. The insert fails on duplicate memberships so existing access cannot be silently changed.

```sql
insert into studio_private.staff_members (user_id, role, active)
values
  ('<verified-owner-auth-uuid>'::uuid, 'owner', true),
  ('<verified-developer-auth-uuid>'::uuid, 'developer_admin', true)
returning user_id, role, active;
```

4. Have each recipient verify their own sign-in against the staging Admin Central preview. For denial tests, use a separately approved disposable Auth account with no staff membership.

## Disable or recover access

Start deactivation by setting `active = false` for the verified Auth UUID in trusted SQL. Verify that exactly one intended row was changed. The authorization function denies subsequent requests from that user, including older otherwise-valid JWTs. Invalidate that user’s existing Auth sessions through authorized Supabase administration. Have the user sign out if they still have access to their browser. Keep the membership disabled during credential recovery.

For recovery, verify the recipient out of band, reset the credentials and invalidate old Auth sessions through the trusted administrative process. Re-enable the existing membership only after reviewing the intended role and confirming the cleanup. An old session can become usable again if the membership is reactivated before that session is revoked.

The staging implementation includes no self-service recovery or registration. Before production rollout, approve and test MFA enrollment, factor recovery, access-token lifetime, password recovery delivery, redirect allowlists and the production permission matrix. See [Supabase session behavior](https://supabase.com/docs/guides/auth/sessions).
