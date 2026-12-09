import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'

const endpoint = 'https://vjgtuxvvoliazdqaqszc.supabase.co'
const storageKey = 'artisantos:staging-staff:session'
const mockUser = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', user_metadata: { role: 'owner' } }
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

function fakeSession() {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600
  const token = [encode({ alg: 'HS256', typ: 'JWT' }), encode({ sub: mockUser.id, exp: expiresAt }), 'test'].join('.')
  return { access_token: token, refresh_token: 'fixture-refresh', token_type: 'bearer', user: mockUser, expires_in: 3600, expires_at: expiresAt }
}

async function interceptStaffApi(page: Page) {
  const session = fakeSession()
  const api = { signIns: 0, signOuts: 0, refreshes: 0, checks: 0, login: true, refresh: true, offline: false, logoutFails: false, rpcStatus: 200,
    staff: [{ staff_role: 'developer_admin', permissions: ['admin.access', 'website.manage', 'media.manage'] }],
  }
  await page.route(endpoint + '/**', async (route) => {
    const url = new URL(route.request().url())
    const headers = { 'access-control-allow-origin': '*' }
    if (url.pathname === '/auth/v1/token') {
      const refresh = url.searchParams.get('grant_type') === 'refresh_token'
      if (refresh) api.refreshes++
      else api.signIns++
      if (refresh ? api.refresh : api.login) return route.fulfill({ headers, json: session })
      return route.fulfill({ headers, status: 400, json: {
        code: refresh ? 'refresh_token_not_found' : 'invalid_credentials',
        msg: 'Sensitive upstream diagnostic',
      } })
    }
    if (url.pathname === '/rest/v1/rpc/current_studio_staff_access') {
      api.checks++
      if (api.offline) return route.abort('internetdisconnected')
      if (route.request().headers().authorization !== 'Bearer ' + session.access_token) {
        return route.fulfill({ headers, status: 401, json: { message: 'Invalid token' } })
      }
      if (api.rpcStatus !== 200) return route.fulfill({ headers, status: api.rpcStatus, json: { code: 'PGRST202', message: 'Missing RPC' } })
      return route.fulfill({ headers, json: api.staff })
    }
    if (url.pathname === '/auth/v1/logout') {
      api.signOuts++
      if (api.logoutFails) return route.abort('internetdisconnected')
      return route.fulfill({ headers, status: 204 })
    }
    return route.fulfill({ headers, status: 404 })
  })
  return { api, session }
}

async function fillCredentials(page: Page) {
  await page.getByLabel('Staff email').fill('staff@example.invalid')
  await page.getByLabel('Password', { exact: true }).fill(randomUUID())
}

test('anonymous visitors and local demo storage cannot open staging Admin Central', async ({ page }) => {
  const { api } = await interceptStaffApi(page)
  api.login = false
  await page.addInitScript(() => window.sessionStorage.setItem('artisantos:dev-admin', 'active'))
  await page.goto('/catalog')
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  expect(api.signIns).toBe(0)
  await fillCredentials(page)
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Hide password' }).click()
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Sign-in failed. Check your credentials and try again.')
  await expect(page.getByText('Sensitive upstream diagnostic')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Start development demo' })).toHaveCount(0)
})

test('backend-authorized staff restore on reload, recheck access and sign out', async ({ page }) => {
  const { api } = await interceptStaffApi(page)
  await page.goto('/login')
  await fillCredentials(page)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Finance' })).toHaveCount(0)
  const previous = api.checks
  await page.reload()
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible()
  expect(api.checks).toBeGreaterThan(previous)
  await page.goto('/website-studio/homepage')
  await expect(page.getByText('Workspace unavailable')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save Draft' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Publish' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  expect(api.signOuts).toBe(1)
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull()
  await page.reload()
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
})

test('forged storage, missing permission and deactivated membership fail closed', async ({ page }) => {
  const { api, session } = await interceptStaffApi(page)
  await page.addInitScript(({ key, value }) => {
    if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, JSON.stringify(value))
  }, { key: storageKey, value: { ...session, access_token: session.access_token + 'forged' } })
  await page.goto('/')
  await expect(page.getByRole('alert')).toHaveText('This account does not have active staff access.')
  await page.evaluate(({ key, value }) => sessionStorage.setItem(key, JSON.stringify(value)), { key: storageKey, value: session })
  api.staff = [{ staff_role: 'developer_admin', permissions: ['website.manage'] }]
  await page.reload()
  await expect(page.getByRole('alert')).toHaveText('This account does not have active staff access.')
  api.staff = [{ staff_role: 'developer_admin', permissions: ['admin.access'] }]
  await page.reload()
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible()
  api.staff = []
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.getByRole('alert')).toHaveText('This account does not have active staff access.')
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
})

test('session refresh, revocation and RPC failures do not expose protected interfaces', async ({ page }) => {
  const { api, session } = await interceptStaffApi(page)
  await page.addInitScript(({ key, value }) => {
    sessionStorage.setItem(key, JSON.stringify(value))
  }, { key: storageKey, value: { ...session, expires_at: 1 } })
  api.rpcStatus = 404
  await page.goto('/')
  await expect(page.getByRole('alert')).toHaveText('Staff access could not be verified. Try again.')
  expect(api.refreshes).toBeGreaterThan(0)
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
  api.rpcStatus = 200
  api.offline = true
  await page.getByRole('button', { name: 'Retry access check' }).click()
  await expect(page.getByRole('alert')).toHaveText('Staff access could not be verified. Try again.')
  api.offline = false
  await page.getByRole('button', { name: 'Retry access check' }).click()
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible()
  api.refresh = false
  await page.reload()
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
})

test('logout removes local access even when server revocation cannot be confirmed', async ({ page }) => {
  const { api } = await interceptStaffApi(page)
  await page.goto('/login')
  await fillCredentials(page)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByText('Dashboard data unavailable')).toBeVisible()
  api.logoutFails = true
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Signed out here. Server sign-out could not be confirmed.')
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
})
