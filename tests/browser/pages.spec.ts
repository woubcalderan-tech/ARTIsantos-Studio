import { expect, test, type Page } from '@playwright/test'
import { adminRoutes, publicRoutes } from './routes'

const deployUrl = (baseURL: string | undefined, path: string) => new URL('.' + path, baseURL).href

async function expectValidPage(page: Page, url: string, title: string) {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' })
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  expect((await page.reload({ waitUntil: 'domcontentloaded' }))?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
}

test('the Pages storefront serves deep links, refreshes, assets and navigation under its base', async ({ page, baseURL }) => {
  test.setTimeout(240_000)
  const errors: string[] = []
  const checkedAssets = new Set<string>()
  const base = new URL(baseURL!)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (!['image', 'font', 'script', 'stylesheet'].includes(response.request().resourceType())) return
    const url = new URL(response.url())
    if (response.status() >= 400 || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) errors.push(response.url())
    checkedAssets.add(response.request().resourceType())
  })
  const routes = [...publicRoutes, ['/artwork/textured-calm', 'Textured Calm']] as const
  for (const [path, title] of routes) {
    const url = deployUrl(baseURL, path)
    if (title === 'Page not found') {
      expect((await page.goto(url))?.status()).toBe(404)
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
      expect((await page.reload())?.status()).toBe(404)
    } else {
      await expectValidPage(page, url, title)
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (image) => {
          image.loading = 'eager'
          return image.decode()
        }))
      })
    }
  }

  await page.goto(deployUrl(baseURL, '/'))
  await expect(page.getByText('Development preview', { exact: true })).toBeVisible()
  for (const [rel, sizes, file] of [
    ['icon', '16x16', 'icon-16.png'], ['icon', '32x32', 'icon-32.png'],
    ['apple-touch-icon', '180x180', 'icon-180.png'],
  ]) {
    const iconURL = deployUrl(baseURL, '/brand/' + file)
    const href = await page.locator(`link[rel="${rel}"][sizes="${sizes}"]`).evaluate((link: HTMLLinkElement) => link.href)
    expect(href).toBe(iconURL)
    const response = await page.request.get(href)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/png')
  }
  const manifestURL = await page.locator('link[rel="manifest"]').evaluate((link: HTMLLinkElement) => link.href)
  expect(manifestURL).toBe(deployUrl(baseURL, '/brand/site.webmanifest'))
  const manifestResponse = await page.request.get(manifestURL)
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(new URL(manifest.start_url, manifestURL).href).toBe(base.href)
  expect(manifest.icons.map(({ sizes }: { sizes: string }) => sizes)).toEqual(['192x192', '512x512'])
  for (const { src } of manifest.icons) {
    expect((await page.request.get(new URL(src, manifestURL).href)).ok()).toBe(true)
  }
  const loadedFonts = await page.evaluate(async () => (await Promise.all([
    document.fonts.load('16px "Inter Variable"'),
    document.fonts.load('24px "Bodoni Moda Variable"'),
  ])).map((faces) => faces.length))
  expect(loadedFonts.every((count) => count > 0)).toBe(true)
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }).click()
  await expect(page).toHaveURL(deployUrl(baseURL, '/shop'))
  await page.getByRole('link', { name: 'Luminous Path' }).click()
  await expect(page).toHaveURL(deployUrl(baseURL, '/artwork/luminous-path'))
  expect([...checkedAssets]).toEqual(expect.arrayContaining(['font', 'image', 'script', 'stylesheet']))
  expect(errors).toEqual([])
})

test('the public admin demonstration stays separate from every protected route', async ({ page, baseURL }) => {
  test.setTimeout(90_000)
  await page.goto(deployUrl(baseURL, '/'))
  await page.getByRole('link', { name: 'Admin Central demo' }).click()
  await expect(page).toHaveURL(deployUrl(baseURL, '/admin-demo'))
  await expect(page.getByText(/Read-only Admin Central demo/)).toBeVisible()
  await expect(page.getByText('Sample data', { exact: true })).toHaveCount(4)
  await expect(page.getByRole('table', { name: 'Sample recent orders' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Add artwork|Create collection/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Start development demo|End demo session/ })).toHaveCount(0)
  await page.getByRole('link', { name: 'Catalog' }).click()
  await expect(page).toHaveURL(deployUrl(baseURL, '/admin-demo/catalog'))

  for (const [path, title] of adminRoutes) {
    await expectValidPage(page, deployUrl(baseURL, path.replace('/admin', '/admin-demo')), title)
  }
  expect(await page.evaluate(() => sessionStorage.getItem('artisantos:dev-admin'))).toBeNull()
  await page.addInitScript(() => sessionStorage.setItem('artisantos:dev-admin', 'active'))
  for (const [path] of adminRoutes) {
    await expectValidPage(page, deployUrl(baseURL, path), 'Admin Central')
    await expect(page.getByText('Administrative access is unavailable.')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Admin navigation' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Start development demo' })).toHaveCount(0)
  }

  for (const path of ['/admin/website-studio/homepage', '/admin-demo/website-studio/homepage']) {
    expect((await page.goto(deployUrl(baseURL, path)))?.status()).toBe(404)
    await expect(page.locator('iframe')).toHaveCount(0)
  }
})
