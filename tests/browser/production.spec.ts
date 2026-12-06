import { expect, test } from '@playwright/test'
import { adminRoutes, publicRoutes } from './routes'

test('built storefront supports direct navigation and refresh', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  for (const [path, name] of publicRoutes) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('built admin denies all departments even with a leftover demo session', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('artisantos:dev-admin', 'active'))
  for (const [path] of adminRoutes) {
    await page.goto(path)
    await expect(page.getByText('Administrative access is unavailable.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start development demo' })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('Administrative access is unavailable.')).toBeVisible()
  }
})
