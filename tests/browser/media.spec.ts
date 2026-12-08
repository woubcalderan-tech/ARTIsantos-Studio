import { expect, test, type Page } from '@playwright/test'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'
import type { MediaSnapshot } from '../../src/domain/contracts/media'

const libraryPath = '/admin/website-studio/media'
const api = '/__studio-media'
const evidence = 'verification/website-studio/a3.4'

type Sample = { name: string; mimeType: string; buffer: Buffer }

async function snapshot(page: Page): Promise<MediaSnapshot> {
  const response = await page.request.get(api + '/library')
  expect(response.ok()).toBe(true)
  return response.json() as Promise<MediaSnapshot>
}

async function start(page: Page, path = libraryPath) {
  await page.goto(path)
  await page.getByRole('button', { name: 'Start development demo' }).click()
}

async function inspect(page: Page, name: string) {
  await page.getByRole('searchbox', { name: 'Search media' }).fill(name)
  await page.getByRole('button', { name: 'Inspect ' + name, exact: true }).click()
}

const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')

test('A3.4 uploads, validates, optimizes, organizes and inspects managed images', async ({ page, playwright, baseURL }) => {
  test.setTimeout(110_000)
  await start(page)
  const grid = page.getByRole('list', { name: 'Image grid' })
  await expect(grid.getByRole('listitem').first()).toBeVisible()
  await page.getByRole('button', { name: 'New folder' }).click()
  await page.getByRole('textbox', { name: 'Folder name' }).fill('Optimization review')
  await page.getByRole('button', { name: 'Create folder' }).click()
  await page.getByRole('button', { name: /Optimization review/ }).click()
  await page.getByRole('button', { name: 'New folder' }).click()
  await page.getByRole('textbox', { name: 'Folder name' }).fill('Test images')
  await page.getByRole('button', { name: 'Create folder' }).click()
  await page.getByRole('button', { name: /Test images/ }).click()

  const artwork = await sharp('public/images/hero.webp').png().toBuffer()
  const alpha = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 80, g: 39, b: 25, alpha: .45 } } }).png().toBuffer()
  const oriented = await sharp({ create: { width: 1320, height: 880, channels: 3, background: '#a67a55' } })
    .jpeg({ quality: 95 }).withMetadata({ orientation: 6 }).toBuffer()
  const small = await sharp({ create: { width: 190, height: 240, channels: 3, background: '#c6a381' } }).webp().toBuffer()
  const over = await sharp({ create: { width: 8100, height: 25, channels: 3, background: '#3b3028' } }).png().toBuffer()
  const smallHeader = await sharp({ create: { width: 698, height: 401, channels: 3, background: '#726250' } }).jpeg().toBuffer()
  const samples: Sample[] = [
    { name: 'review-texture.png', mimeType: 'image/png', buffer: artwork },
    { name: 'review-square.png', mimeType: 'image/png', buffer: alpha },
    { name: 'review-rotated.jpg', mimeType: 'image/jpeg', buffer: oriented },
    { name: 'review-small.webp', mimeType: 'image/webp', buffer: small },
    { name: 'review-invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') },
    { name: 'review-oversize.png', mimeType: 'image/png', buffer: over },
    { name: 'review-truncated.jpg', mimeType: 'image/jpeg', buffer: smallHeader.subarray(0, smallHeader.length - 120) },
  ]
  const filenames = samples.slice(0, 4).map(({ name }) => name)
  await page.getByLabel('Image upload files').setInputFiles(samples)
  await expect(page.getByText('Original and web versions are available.')).toHaveCount(4)
  await expect(page.getByText('Choose a valid JPEG, PNG, or WebP raster image.').first()).toBeVisible()
  await expect(page.getByText('This image exceeds the decoded dimensions limit.')).toBeVisible()
  await expect(page.getByText('Image processing failed. Check the file and retry.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retry upload' })).toHaveCount(3)
  await page.screenshot({ path: evidence + '/library-uploads.png', animations: 'disabled' })

  const loaded = await snapshot(page)
  const assets = filenames.map((name) => loaded.assets.find(({ filename }) => filename === name)!)
  expect(assets.every(Boolean)).toBe(true)
  expect(assets.map(({ width, height }) => [width, height])).toEqual([[1800, 680], [1024, 1024], [880, 1320], [190, 240]])
  const folderId = assets[0]!.folderId
  expect(loaded.folders.find((folder) => folder.id === folderId)?.name).toBe('Test images')
  const noSession = await playwright.request.newContext({ baseURL })
  try {
    expect((await noSession.get(api + '/original/' + assets[0]!.id)).status()).toBe(401)
    expect((await noSession.get(api + '/library')).status()).toBe(401)
    const rawPath = 'test-results/media-storage/' + assets[0]!.id + '/original'
    expect((await noSession.get('/' + rawPath)).status()).toBe(403)
    expect((await noSession.get('/@fs/' + resolve(rawPath).replaceAll('\\', '/'))).status()).toBe(403)
    expect((await noSession.post(api + '/session', { headers: { Origin: 'https://example.invalid', 'Sec-Fetch-Site': 'cross-site' } })).status()).toBe(403)
    expect((await noSession.get(api + '/web/' + assets[0]!.id)).status()).toBe(200)
  } finally { await noSession.dispose() }

  const comparison = []
  for (const [index, asset] of assets.entries()) {
    const original = await page.request.get(api + '/original/' + asset.id)
    expect(hash(await original.body())).toBe(hash(samples[index]!.buffer))
    expect(asset.bytes).toBe(samples[index]!.buffer.length)
    const web = asset.variants.filter(({ kind }) => kind === 'web').sort((a, b) => b.width - a.width)
    expect(new Set(web.map(({ width }) => width)).size).toBe(web.length)
    expect(web.every(({ width }) => width <= asset.width)).toBe(true)
    for (const variant of asset.variants) {
      const bytes = await (await page.request.get(api + '/variant/' + asset.id + '/' + variant.id)).body()
      const metadata = await sharp(bytes).metadata()
      expect([metadata.width, metadata.height, bytes.length]).toEqual([variant.width, variant.height, variant.bytes])
      expect(Math.abs(variant.height - variant.width * asset.height / asset.width)).toBeLessThanOrEqual(1)
      if (index === 1) expect(metadata.hasAlpha).toBe(true)
    }
    comparison.push({ name: asset.filename, width: asset.width, height: asset.height, original: asset.bytes,
      web: web[0]!.bytes, webWidth: web[0]!.width, webHeight: web[0]!.height })
  }
  await test.info().attach('Optimization comparison', { body: JSON.stringify(comparison, null, 2), contentType: 'application/json' })
  const artWeb = await (await page.request.get(api + '/web/' + assets[0]!.id)).body()
  const [before, after] = await Promise.all([sharp(artwork).removeAlpha().raw().toBuffer(), sharp(artWeb).removeAlpha().raw().toBuffer()])
  const meanPixelDifference = before.reduce((total, value, index) => total + Math.abs(value - after[index]!), 0) / before.length
  expect(meanPixelDifference).toBeLessThan(4)
  await writeFile(evidence + '/original-texture.png', artwork)
  await writeFile(evidence + '/optimized-texture.webp', artWeb)
  await writeFile(evidence + '/optimization-results.json', JSON.stringify({ comparison, meanPixelDifference }, null, 2))
  await test.info().attach('Original texture', { body: artwork, contentType: 'image/png' })
  await test.info().attach('Optimized texture', { body: artWeb, contentType: 'image/webp' })
  console.log('Media optimization', JSON.stringify({ comparison, meanPixelDifference }))

  await page.getByLabel('Image upload files').setInputFiles({ ...samples[0]!, name: 'different-name.png' })
  await expect(page.getByText('Identical image already exists. Reuse it from the library.')).toBeVisible()
  expect((await snapshot(page)).assets.filter(({ id }) => id === assets[0]!.id)).toHaveLength(1)
  const drop = await page.evaluateHandle(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 351
    canvas.height = 219
    canvas.getContext('2d')?.fillRect(0, 0, 125, 155)
    const file = await new Promise<Blob>((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/png'))
    const data = new DataTransfer()
    data.items.add(new File([file], 'review-dropped.png', { type: 'image/png' }))
    return data
  })
  await page.getByRole('region', { name: 'Media workspace' }).dispatchEvent('drop', { dataTransfer: drop })
  await expect(page.getByRole('button', { name: 'Inspect review-dropped.png' })).toBeVisible()
  await page.getByRole('button', { name: 'Rename or move folder' }).click()
  await page.getByRole('textbox', { name: 'Folder name' }).fill('Verified files')
  await page.getByRole('button', { name: 'Save folder' }).click()
  await expect(page.getByRole('button', { name: /Verified files/ })).toBeVisible()
  await page.getByRole('button', { name: 'List view' }).click()
  await page.getByRole('button', { name: 'Inspect review-small.webp', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Select review-rotated.jpg' }).check()
  await expect(page.getByRole('heading', { name: '2 images selected' })).toBeVisible()
  await page.getByRole('button', { name: 'Add favorites' }).click()
  await page.getByLabel('Move to folder').selectOption('archive')
  await page.getByRole('button', { name: 'Move selected' }).click()
  await expect.poll(async () => (await snapshot(page)).assets.find(({ id }) => id === assets[3]!.id)?.folderId).toBe('archive')
  await page.getByRole('button', { name: /Favorites/ }).click()
  await page.getByLabel('Sort media').selectOption('resolution')
  await expect(page.getByRole('list', { name: 'Image list' }).getByRole('listitem').first()).toContainText('review-rotated.jpg')
  await page.getByLabel('File type').selectOption('image/webp')
  await expect(page.getByRole('list', { name: 'Image list' }).getByRole('listitem')).toHaveCount(1)
  await page.screenshot({ path: evidence + '/library-list.png', animations: 'disabled' })
  await page.reload()
  await inspect(page, 'review-texture.png')
  await expect(page.getByRole('region', { name: 'Media workspace' }).getByRole('button', { name: 'Inspect review-texture.png' })).toBeVisible()
  await expect.poll(async () => (await snapshot(page)).assets.find(({ id }) => id === assets[3]!.id)?.favorite).toBe(true)
  await page.getByRole('link', { name: 'Homepage', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Homepage editor' })).toBeVisible()
  await page.getByRole('link', { name: 'Media Library', exact: true }).click()
  await inspect(page, 'review-texture.png')
  await page.screenshot({ path: evidence + '/library-optimized.png', animations: 'disabled' })
})

test('A3.4 selects newly uploaded media without publishing and protects active draft references', async ({ page, context }) => {
  test.setTimeout(80_000)
  await start(page, '/admin/website-studio/homepage')
  const preview = page.frameLocator('iframe')
  const hero = preview.locator('.home-hero img')
  const inspector = page.getByRole('complementary', { name: 'Section settings' })
  await inspector.getByLabel('Headline', { exact: true }).fill('An independent media test')
  const button = inspector.getByRole('button', { name: 'Choose desktop hero image' })
  await button.click()
  let picker = page.getByRole('dialog', { name: 'Select storefront image' })
  await expect(picker.getByText('Recommended aspect ratio: 24:13').first()).toBeVisible()
  await picker.getByRole('checkbox', { name: 'Compatible proportions' }).check()
  await expect(picker.getByRole('button', { name: 'Inspect icon-16.png', exact: true })).toHaveCount(0)
  await picker.getByRole('checkbox', { name: 'Compatible proportions' }).uncheck()
  await picker.getByRole('searchbox', { name: 'Search media' }).fill('Gilded Tide')
  await picker.getByRole('button', { name: 'Inspect Gilded Tide', exact: true }).click()
  await picker.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(hero).toHaveAttribute('src', '/images/hero.webp')
  await expect(button).toBeFocused()

  await button.click()
  picker = page.getByRole('dialog', { name: 'Select storefront image' })
  const image = await sharp({ create: { width: 1248, height: 676, channels: 3, background: '#ce9963' } }).png().toBuffer()
  await picker.getByLabel('Image upload files').setInputFiles({ name: 'selection-proof.png', mimeType: 'image/png', buffer: image })
  await picker.getByRole('button', { name: 'Inspect image', exact: true }).click()
  await picker.getByRole('button', { name: 'Crop & Focus', exact: true }).click()
  await picker.getByLabel('Focal position').selectOption('right center')
  await picker.getByRole('button', { name: 'Apply focus' }).click()
  await page.screenshot({ path: evidence + '/library-selection-crop.png', animations: 'disabled' })
  await picker.getByRole('button', { name: 'Use image' }).click()
  await expect(picker).toHaveCount(0)
  await expect(hero).toHaveAttribute('src', /\/__studio-media\/web\//)
  await expect(hero).toHaveCSS('object-position', '100% 50%')
  await expect(preview.getByRole('heading', { level: 1 })).toHaveText('An independent media test')
  const asset = (await snapshot(page)).assets.find(({ filename }) => filename === 'selection-proof.png')!

  const other = await context.newPage()
  await other.goto('/?website-studio=preview')
  await expect(other.locator('.home-hero img')).toHaveAttribute('src', '/images/hero.webp')
  await start(other)
  await inspect(other, asset.name)
  await other.getByRole('button', { name: 'Usage', exact: true }).click()
  await expect(other.getByText('Homepage / Hero / Desktop', { exact: true })).toBeVisible()
  await expect(other.getByRole('button', { name: 'Delete', exact: true })).toBeDisabled()
  await other.screenshot({ path: evidence + '/library-usage-protection.png', animations: 'disabled' })
  const options = { headers: { Origin: new URL(other.url()).origin, 'Sec-Fetch-Site': 'same-origin' }, data: { type: 'delete', ids: [asset.id] } }
  expect(await (await other.request.post(api + '/action', options)).json()).toEqual({ deleted: 0, protected: 1 })
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(hero).toHaveAttribute('src', '/images/hero.webp')
  await expect.poll(async () => (await snapshot(other)).usage.some(({ assetId, state }) => assetId === asset.id && state === 'history')).toBe(true)
  expect(await (await other.request.post(api + '/action', options)).json()).toEqual({ deleted: 0, protected: 1 })
  await page.getByRole('button', { name: 'Redo' }).click()
  await expect(hero).toHaveAttribute('src', /\/__studio-media\/web\//)
  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect.poll(async () => (await snapshot(other)).usage.some(({ assetId }) => assetId === asset.id)).toBe(false)
  expect(await (await other.request.post(api + '/action', options)).json()).toEqual({ deleted: 1, protected: 0 })
  expect((await other.request.get(api + '/web/' + asset.id)).status()).toBe(404)
  const published = (await snapshot(other)).assets.find(({ legacyPath }) => legacyPath === 'images/hero.webp')!
  expect(await (await other.request.post(api + '/action', { ...options, data: { type: 'delete', ids: [published.id] } })).json())
    .toEqual({ deleted: 0, protected: 1 })
  await other.close()
})
