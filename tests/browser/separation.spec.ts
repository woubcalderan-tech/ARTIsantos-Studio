import { expect, test } from '@playwright/test'
import sharp from 'sharp'

const admin = 'http://127.0.0.1:5191'

test('independent development apps keep routes and local login separate', async ({ page }) => {
  await page.goto('/shop', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Shop', level: 1 })).toBeVisible()
  await page.goto('/admin', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  expect((await page.request.get('/admin.entry.html')).ok()).toBe(false)
  await page.goto(admin + '/login', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Start development demo' }).click()
  await expect(page).toHaveURL(admin + '/')
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  await page.getByRole('link', { name: 'Catalog', exact: true }).click()
  await expect(page).toHaveURL(admin + '/catalog')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Catalog', exact: true })).toBeVisible()
})

test('editor applies an uploaded derivative across origins without publishing the draft', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(admin + '/website-studio/homepage', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Start development demo' }).click()
  await expect(page.getByRole('heading', { name: 'Homepage editor' })).toBeVisible()
  await expect(page.locator('iframe')).toHaveAttribute('src', baseURL + '/?website-studio=preview')
  const preview = page.frameLocator('iframe')
  const hero = preview.locator('.home-hero img')
  await expect(preview.locator('.home-hero')).toHaveCSS('outline-style', 'solid')
  await preview.locator('body').evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(async (image) => {
      image.loading = 'eager'
      await image.decode()
    }))
  })
  await page.screenshot({ path: 'verification/a4.0/after/editor.png', animations: 'disabled' })
  await page.getByLabel('Headline', { exact: true }).fill('Independent draft')
  await expect(preview.getByRole('heading', { level: 1 })).toHaveText('Independent draft')
  await page.getByRole('button', { name: 'Choose desktop hero image' }).click()
  const picker = page.getByRole('dialog', { name: 'Select storefront image' })
  const bytes = await sharp({ create: { width: 1248, height: 676, channels: 3, background: '#ce9964' } }).png().toBuffer()
  await picker.getByLabel('Image upload files').setInputFiles({ name: 'a4-preview.png', mimeType: 'image/png', buffer: bytes })
  await picker.getByRole('button', { name: 'Inspect image', exact: true }).click()
  await picker.getByRole('button', { name: 'Use image' }).click()
  await expect(hero).toHaveAttribute('src', /\/__studio-media\/web\//)
  await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
  const derivative = await hero.getAttribute('src')
  expect(new URL(derivative!, baseURL).origin).toBe(baseURL)
  expect((await page.request.get(new URL(derivative!, baseURL).href)).headers()['content-type']).toContain('image/webp')
  expect((await page.request.post(new URL(derivative!, baseURL).href)).status()).toBe(404)
  expect((await page.request.get(baseURL + '/__studio-media/library', { headers: { Accept: 'application/json' } })).status()).toBe(404)
  expect((await page.request.get(baseURL + '/test-results-independent/media/index.json', { headers: { Accept: 'application/json' } })).ok()).toBe(false)
  await expect(page.getByRole('button', { name: 'Save Draft' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Publish' })).toBeDisabled()

  const publicPage = await context.newPage()
  await publicPage.goto(baseURL + '/', { waitUntil: 'domcontentloaded' })
  await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('The extraordinary awaits.')
  await expect(publicPage.locator('.home-hero img')).toHaveAttribute('src', '/images/hero.webp')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(preview.getByRole('heading', { level: 1 })).toHaveText('The extraordinary awaits.')
})
