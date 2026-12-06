import { expect, test, type Page } from '@playwright/test'
import { adminRoutes, publicRoutes } from './routes'

async function openAdmin(page: Page) {
  await page.goto('/admin')
  await page.getByRole('button', { name: 'Start development demo' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible()
}

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

test('every public route supports direct access and refresh', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  for (const [path, name] of publicRoutes) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('storefront navigation, keyboard focus, motion and catalog states', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'A different perspective.' })).toBeVisible()
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Skip to content' })
  await expect(skipLink).toBeFocused()
  expect(await skipLink.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const previous = page.getByRole('button', { name: 'Previous slide' })
  await previous.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Studies in texture.' })).toBeVisible()
  const heroLink = page.getByRole('region', { name: 'Featured collections' }).getByRole('link')
  expect(await heroLink.evaluate((link) => getComputedStyle(link).transitionDuration)).toBe('0s')
  await heroLink.click()
  await expect(page.getByRole('heading', { name: 'Material Studies', level: 1 })).toBeVisible()
  await expect(page).toHaveTitle('Material Studies | ARTIsantos Studio')
  await expect(page.getByRole('link', { name: 'Collections', exact: true }).first()).toHaveAttribute('aria-current', 'page')
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }).click()
  await page.getByRole('link', { name: 'Coastal Light' }).click()
  await expect(page.getByText('Price upon request')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Artwork inquiries' })).toBeVisible()
  await expect(page.getByText('$0.00')).toHaveCount(0)
  await page.getByRole('link', { name: 'Sold artwork archive' }).click()
  await page.getByRole('link', { name: 'Low Tide Study' }).click()
  await expect(page.getByText('Sold original')).toBeVisible()
  await expect(page.getByRole('button', { name: /buy|add to cart/i })).toHaveCount(0)
})

test('development access starts closed, persists on refresh and can be ended', async ({ page }) => {
  await page.goto('/admin/catalog')
  await expect(page.getByRole('button', { name: 'Start development demo' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Start development demo' }).click()
  await expect(page.getByRole('heading', { name: 'Catalog', level: 1 })).toBeVisible()
  for (const [path, name] of adminRoutes) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  }
  await page.goto('/admin/unknown')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Admin navigation' }).getByRole('link', { name: 'Dashboard' }).click()
  await expect(page.getByText('Sample data', { exact: true })).toHaveCount(4)
  await page.getByRole('button', { name: 'Help' }).click()
  await expect(page.getByRole('dialog', { name: 'Help' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('link', { name: 'Add artwork' }).click()
  await expect(page.getByRole('heading', { name: 'Catalog', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: 'End demo session' }).click()
  await expect(page.getByRole('button', { name: 'Start development demo' })).toBeVisible()
})

test('layout widths, assets, console and desktop captures', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()) })
  await openAdmin(page)
  for (const width of [390, 768, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 })
    for (const [path, title] of [['/', 'A different perspective.'], ['/shop', 'Shop'], ['/collections', 'Collections'], ['/admin', 'Dashboard'], ['/admin/catalog', 'Catalog']] as const) {
      await page.goto(path)
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
      await expectNoOverflow(page)
    }
  }
  await page.setViewportSize({ width: 1440, height: 1024 })
  for (const [name, path] of [['homepage', '/'], ['shop', '/shop'], ['collections', '/collections'], ['admin-dashboard', '/admin'], ['admin-catalog', '/admin/catalog']] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, (image) => {
        image.loading = 'eager'
        return image.decode()
      }))
    })
    await page.screenshot({ path: 'verification/a2.0/' + name + '.png', fullPage: true, animations: 'disabled' })
  }
  expect(errors).toEqual([])
})
