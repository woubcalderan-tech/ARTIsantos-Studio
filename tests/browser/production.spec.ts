import { expect, test } from '@playwright/test'
import { adminRoutes, publicRoutes } from './routes'

test('built storefront fails closed without hosted data on direct navigation and refresh', async ({ page }) => {
  test.setTimeout(180_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  for (const [path] of publicRoutes) {
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: 'Studio temporarily unavailable', level: 1 })).toBeVisible()
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: 'Studio temporarily unavailable', level: 1 })).toBeVisible()
  }
  for (const path of ['/admin', '/admin-demo', '/website-studio/homepage']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: 'Studio temporarily unavailable' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
  }
  expect((await page.request.get('/assets/missing.js')).status()).toBe(404)
  expect((await page.request.get('/__studio-media/library')).status()).toBe(404)
  expect(errors).toEqual([])
})

test('built admin denies all departments even with a leftover demo session', async ({ page }) => {
  const origin = 'http://127.0.0.1:4181'
  await page.addInitScript(() => {
    sessionStorage.setItem('artisantos:dev-admin', 'active')
    sessionStorage.setItem('artisantos:staging-staff:session', JSON.stringify({ active: true, role: 'owner' }))
  })
  for (const path of [...adminRoutes.map(([route]) => route.slice('/admin'.length) || '/'), '/login', '/website-studio/homepage', '/website-studio/media']) {
    expect((await page.goto(origin + path))?.status()).toBe(200)
    await expect(page.getByText('Administrative access is unavailable.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start development demo' })).toHaveCount(0)
    await expect(page.getByLabel('Staff email')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('Administrative access is unavailable.')).toBeVisible()
  }
  await page.goto(origin)
  await expect(page.getByRole('link', { name: 'Administrator sign-in' })).toHaveAttribute('href', '/login')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow')
  expect(await (await page.request.get(origin + '/robots.txt')).text()).toContain('Allow: /')
  expect((await page.request.get(origin + '/assets/missing.js')).status()).toBe(404)
  expect((await page.request.get(origin + '/__studio-media/library')).status()).toBe(404)
})
