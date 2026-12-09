# Staging staff authentication

Admin Central uses Supabase Auth email and password sign-in in staging. A session is restored from tab-scoped storage on reload and refreshed by the Supabase SDK. The login and workspace use the existing Admin Central layout and controls. Sign-out clears the local session and attempts to revoke that session through Supabase Auth. If the revocation request fails, the UI reports that server sign-out could not be confirmed.

A session only starts the authorization check. Admin Central renders its workspace after a successful call to `current_studio_staff_access()` that includes `admin.access`. It rechecks on navigation, session changes, focus, connectivity changes and every 30 seconds. During a check the protected workspace is hidden. A failed check shows a denial or retry screen. The staged dashboard and department paths have no operational data, editing or publication actions.

## Provision the first two accounts

S1.1.1 applied the staging migration and disabled public signup. A Supabase project administrator can follow these steps after receiving separate authorization to create the two permanent accounts. The temporary verification accounts were removed.

The approved Developer membership has been assigned to its confirmed staging Auth UUID and verified by the account holder. The permanent Owner account is deferred. [S1.1 verification report](S1.1-VERIFICATION.md)

1. Open project `artisantos-studio-staging` (`vjgtuxvvoliazdqaqszc`). Under **Authentication → Sign In / Providers**, confirm **Allow new users to sign up** is off and **Email** is enabled. Keep the external delivery and production recovery settings outside this onboarding step.
2. Open **Authentication → Users → Add user → Create new user**. Enter the account holder’s confirmed email. Have the holder generate and enter their own password privately on the trusted operator’s machine, with the operator retaining control of the dashboard session. Set **Auto Confirm User** only after verifying email ownership out of band, then select **Create user**. Avoid **Send invitation** while the invitation callback and email delivery remain unverified. If private entry is impractical, use the temporary credential procedure below before assigning staff access.
3. Select the created user in **Authentication → Users**, confirm the email and confirmation state against the intended recipient, and copy the **User UID**. Perform the assignment only for the verified, authorized UUID. Run the corresponding statement in the staging SQL Editor. Each insert fails on duplicate membership so it cannot silently change existing access. Developer onboarding can proceed separately while the Owner is unavailable.

```sql
insert into studio_private.staff_members (user_id, role, active)
values ('<verified-developer-auth-uuid>'::uuid, 'developer_admin', true)
returning user_id, role, active;

insert into studio_private.staff_members (user_id, role, active)
values ('<verified-owner-auth-uuid>'::uuid, 'owner', true)
returning user_id, role, active;
```

4. Verify that the returned row contains the intended UUID, role and `active = true`. Run the query below for each UUID and compare the assigned permissions with the matrix. [Permission matrix](authorization-architecture.md)

```sql
select staff.user_id, staff.role, staff.active,
       array_agg(mapping.permission order by mapping.permission) as permissions
from studio_private.staff_members as staff
join studio_private.role_permissions as mapping on mapping.role = staff.role
where staff.user_id = '<verified-auth-uuid>'::uuid
group by staff.user_id, staff.role, staff.active
order by staff.role;
```

## Set a credential privately when remote

If a holder cannot enter their chosen password at the dashboard, the trusted operator can create the confirmed Auth user with a unique temporary password and transfer it through an approved password manager. Leave staff membership unassigned while the holder replaces it. In a private PowerShell 7 terminal, the holder can make a fresh password sign-in and set their own password through Supabase Auth. Use the staging **publishable** key from the project’s **Connect** dialog or **Settings → API Keys**. The holder enters both passwords at masked prompts on their machine. The session and all credentials stay out of Git, chat and command output. [Supabase password change](https://supabase.com/docs/reference/javascript/auth-updateuser)

```powershell
& {
  $auth = 'https://vjgtuxvvoliazdqaqszc.supabase.co/auth/v1'
  $key = Read-Host 'Staging publishable key'
  if ($key -notmatch '^sb_publishable_[A-Za-z0-9_-]+$') { throw 'Use the staging publishable key.' }
  $email = Read-Host 'Your confirmed staging email'
  $temporary = Read-Host 'Temporary password' -MaskInput
  $chosen = Read-Host 'Your new password' -MaskInput
  $headers = @{ apikey = $key }
  try {
    $session = Invoke-RestMethod -Method Post -Uri "$auth/token?grant_type=password" -Headers $headers -ContentType 'application/json' -Body (@{ email = $email; password = $temporary } | ConvertTo-Json -Compress) -TimeoutSec 20 -ErrorAction Stop
    $headers.Authorization = 'Bearer ' + $session.access_token
    $null = Invoke-RestMethod -Method Put -Uri "$auth/user" -Headers $headers -ContentType 'application/json' -Body (@{ password = $chosen } | ConvertTo-Json -Compress) -TimeoutSec 20 -ErrorAction Stop
    'Password updated. Use your chosen password at staging Admin Central.'
  } catch {
    'Password change could not be confirmed. Ask the trusted operator for help.'
  } finally {
    if ($headers.Authorization) {
      try {
        $null = Invoke-RestMethod -Method Post -Uri "$auth/logout?scope=local" -Headers $headers -TimeoutSec 20 -ErrorAction Stop
      } catch {
        'Server sign-out could not be confirmed. Tell the trusted operator before staff access is assigned.'
      }
    }
    Remove-Variable temporary, chosen, session, headers -ErrorAction SilentlyContinue
  }
}
```

## Verify each account with its holder

Start staging Admin Central from the repo by setting `$env:VITE_STUDIO_ENV = 'staging'` in PowerShell and running `npm run dev:admin`. Open [the staging sign-in preview](http://127.0.0.1:5191/login). The account holder performs the sign-in in their own browser context.

1. Sign in by email and password. Confirm that the Admin Central workspace appears only after the authorization check.
2. In browser developer tools, filter **Network** for `current_studio_staff_access`. Reload and inspect only the response body. Confirm `staff_role` and the exact permission names against the database result. Share only the role, permission identifiers and result. Keep request headers, browser storage and session data private.
3. Confirm the workspace reopens after reload. Visit `/finance` or `/orders` using Developer admin and confirm the workspace remains unavailable. Verify that the Developer response omits every Owner-only permission. Hosted publication is unavailable for both accounts.
4. Select **Sign out**, confirm that the sign-in form returns, then sign in again. Open a separate private browser context at the Admin URL and confirm the anonymous visitor sees only the sign-in screen. Record the Developer and Owner results separately.

## Disable or recover access

Start deactivation by setting `active = false` for the verified Auth UUID in trusted SQL. Verify that exactly one intended row was changed. The authorization function denies subsequent requests from that user, including older otherwise-valid JWTs. Invalidate that user’s existing Auth sessions through authorized Supabase administration. Have the user sign out if they still have access to their browser. Keep the membership disabled during credential recovery.

For recovery, verify the recipient out of band, reset the credentials and invalidate old Auth sessions through the trusted administrative process. Re-enable the existing membership only after reviewing the intended role and confirming the cleanup. An old session can become usable again if the membership is reactivated before that session is revoked.

The staging implementation includes no self-service recovery or registration. Before production rollout, approve and test MFA enrollment, factor recovery, access-token lifetime, password recovery delivery, redirect allowlists and the production permission matrix. See [Supabase session behavior](https://supabase.com/docs/guides/auth/sessions).
