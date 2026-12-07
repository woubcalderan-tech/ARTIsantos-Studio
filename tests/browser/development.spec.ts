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
  await expect(page.getByRole('heading', { name: 'The extraordinary awaits.' })).toBeVisible()
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Skip to content' })
  await expect(skipLink).toBeFocused()
  expect(await skipLink.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const hero = page.getByRole('region', { name: 'The extraordinary awaits.' })
  expect(await hero.evaluate((region) => getComputedStyle(region.querySelector('.home-hero-copy')!).animationName)).toBe('none')
  const heroLink = hero.getByRole('link', { name: 'View collections' })
  expect(await heroLink.evaluate((link) => getComputedStyle(link).transitionDuration)).toBe('0s')
  await heroLink.focus()
  expect(await heroLink.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Collections', level: 1 })).toBeVisible()
  await expect(page).toHaveTitle('Collections | ARTIsantos Studio')
  await expect(page.getByRole('link', { name: 'Collections', exact: true }).first()).toHaveAttribute('aria-current', 'page')
  await page.getByRole('banner').getByRole('link', { name: 'ARTIsantos Studio' }).click()
  await hero.getByRole('link', { name: 'Explore the art' }).click()
  await expect(page).toHaveURL('/shop')
  await page.getByRole('link', { name: 'Coastal Light' }).click()
  await expect(page.getByText('Price upon request')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Artwork inquiries' })).toBeVisible()
  await expect(page.getByText('$0.00')).toHaveCount(0)
  await page.getByRole('link', { name: 'Archive', exact: true }).click()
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

test('A3.1 header and hero across desktop, tablet and mobile', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [360, 800]] as const
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const header = page.getByRole('banner')
    const logo = header.getByRole('link', { name: 'ARTIsantos Studio' })
    const utilities = header.getByRole('navigation', { name: 'Shopping utilities' })
    const hero = page.getByRole('region', { name: 'The extraordinary awaits.' })
    await expect(hero).toBeVisible()
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('.home-hero img'), (image) => image.decode()))
    })
    const mark = (await logo.boundingBox())!
    const icons = (await utilities.boundingBox())!
    expect(Math.abs(mark.x + mark.width / 2 - width / 2)).toBeLessThan(1)
    expect(mark.x + mark.width <= icons.x || mark.y + mark.height <= icons.y).toBe(true)
    await expectNoOverflow(page)
    expect(await hero.locator('img').evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(width <= 780 ? '/hero-portrait.webp' : '/hero.webp')
    await page.screenshot({ path: `verification/a3.1/home-${width}x${height}.png` })
  }
  const utilityRoutes = [
    ['Search', '/search', 'Search'], ['Favorites', '/account/favorites', 'Favorites'],
    ['Customer account', '/account', 'My account'], ['Shopping bag', '/cart', 'Shopping bag'],
  ] as const
  for (const [label, path, heading] of utilityRoutes) {
    await page.getByRole('navigation', { name: 'Shopping utilities' }).getByRole('link', { name: label }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible()
  }
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Journal' }).click()
  await expect(page.getByRole('heading', { name: 'Journal' })).toBeVisible()
  expect(errors).toEqual([])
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
    for (const [path, title] of [['/', 'The extraordinary awaits.'], ['/shop', 'Shop'], ['/collections', 'Collections'], ['/admin', 'Dashboard'], ['/admin/catalog', 'Catalog']] as const) {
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

test('A3.2 collections are aligned and their links resolve to filtered Shop or inquiries', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()) })

  const viewports = [[1920, 1080, 3], [1440, 900, 3], [1280, 800, 3], [1024, 768, 3],
    [768, 1024, 2], [390, 844, 1], [360, 800, 1]] as const
  const titles = ['Fine Art Prints', 'Papier-Mâché Art', 'Original Art', 'Restored Furniture', 'Milk Paint Products', 'Bespoke Commissions']
  const labels = ['SHOP PRINTS', 'SHOP PAPIER-MÂCHÉ', 'SHOP ORIGINALS', 'SHOP FURNITURE', 'SHOP MILK PAINT']
  const section = page.getByRole('region', { name: 'Six ways to bring art home' })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(section.getByRole('heading', { level: 3 })).toHaveText(titles)
  await page.evaluate(() => document.fonts.ready)
  await expect(section.locator('.category-card-number')).toHaveText(['01', '02', '03', '04', '05', '06'])
  expect(await section.locator('img[loading="lazy"]').count()).toBe(6)

  for (const [width, height, columns] of viewports) {
    await page.setViewportSize({ width, height })
    await expectNoOverflow(page)
    const cards = await section.locator('article').evaluateAll((nodes) => nodes.map((node) => {
      const card = node.getBoundingClientRect()
      const link = node.querySelector('a')!.getBoundingClientRect()
      const copy = node.querySelector('.category-card-copy')!
      return { x: card.x, y: card.y, width: card.width, height: card.height, cta: link.bottom,
        fits: copy.scrollHeight <= card.height + 1 && copy.scrollWidth <= card.width + 1 }
    }))
    expect(new Set(cards.map(({ x }) => x)).size).toBe(columns)
    expect(new Set(cards.map(({ y }) => y)).size).toBe(6 / columns)
    const first = cards[0]!
    if (columns === 3) {
      expect(await section.locator('.category-grid').evaluate((grid) => grid.getBoundingClientRect().width)).toBeLessThanOrEqual(1020)
      expect(first.width / first.height).toBeCloseTo(9 / 10, 2)
    }
    for (const [index, card] of cards.entries()) {
      expect(Math.abs(card.width - first.width)).toBeLessThan(1)
      expect(Math.abs(card.height - first.height)).toBeLessThan(1)
      expect(card.x).toBeCloseTo(cards[index % columns]!.x)
      expect(Math.abs(card.cta - cards[Math.floor(index / columns) * columns]!.cta)).toBeLessThan(1)
      expect(card.fits).toBe(true)
    }
    if ([1440, 768, 390].includes(width)) {
      await section.evaluate(async (region) => {
        await document.fonts.ready
        await Promise.all(Array.from(region.querySelectorAll('img'), (image) => {
          image.loading = 'eager'
          return image.decode()
        }))
      })
      await section.screenshot({ path: 'verification/a3.2/refined-collections-' + width + 'x' + height + '.png' })
    }
  }

  const expectedArtwork = [
    ['Still Waters', 'Gilded Tide'], [],
    ['Luminous Path', 'Textured Calm', 'Coastal Light'], [], [],
  ]
  for (const [index, label] of labels.entries()) {
    const cta = section.getByRole('link', { name: label, exact: true })
    await cta.focus()
    await expect(cta).toBeFocused()
    expect(await cta.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Shop', level: 1 })).toBeVisible()
    expect(new URL(page.url()).searchParams.get('category')).toBe(titles[index])
    const matches = expectedArtwork[index]!
    await expect(page.locator('.artwork-grid h3')).toHaveText(matches)
    if (matches.length === 0) await expect(page.getByRole('heading', { name: 'No items in this category yet' })).toBeVisible()
    await page.goBack()
  }

  await section.getByRole('link', { name: 'Inquire now' }).click()
  await expect(page).toHaveURL('/inquiries?subject=bespoke-commissions')
  await expect(page.getByRole('heading', { name: 'Bespoke Commissions', level: 1 })).toBeVisible()
  await page.getByRole('link', { name: 'Studio contact' }).click()
  await expect(page).toHaveURL('/contact')
  await page.goto('/shop?category=Limited%20Editions')
  await expect(page.locator('.artwork-grid h3')).toHaveText(['Gilded Tide'])
  await page.goto('/shop?category=Resin%20Paintings')
  await expect(page.locator('.artwork-grid h3')).toHaveText(expectedArtwork[2]!)
  expect(errors).toEqual([])
})

const featuredSlides = [
  ['Natural Forms', '/collections/natural-forms', '/images/featured/natural-forms.webp', 'Sculptural expressions inspired by the organic beauty of nature. Layers of resin settle at their own pace, so every surface carries its own currents of light and gold.'],
  ['Organic Expressions', '/collections/organic-expressions', '/images/featured/organic-expressions.webp', 'Hand-shaped sculptural forms that celebrate the quiet beauty of natural materials. Each texture reveals the delicate relationship between craftsmanship, simplicity and organic movement.'],
  ['Timeless Patina', '/collections/timeless-patina', '/images/categories/wood.webp', 'Thoughtfully restored surfaces that honor the character of time. Layers of natural milk paint bring renewed depth, warmth and individuality to every piece.'],
] as const

test('A3.3 switches full editorial slides, wraps and maintains alignment', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()) })
  await page.goto('/')
  const carousel = page.getByRole('region', { name: 'Featured collection' })
  const previous = carousel.getByRole('button', { name: 'Previous featured collection' })
  const next = carousel.getByRole('button', { name: 'Next featured collection' })
  const current = carousel.getByRole('group')

  async function expectSlide([title, path, image, description]: typeof featuredSlides[number]) {
    await expect(current).toHaveCount(1)
    await expect(current.getByRole('heading', { name: title, level: 2 })).toBeVisible()
    await expect(current.getByText(description, { exact: true })).toBeVisible()
    await expect(current.getByRole('img')).toHaveAttribute('src', image)
    await expect(current.getByRole('link', { name: 'View the collection' })).toHaveAttribute('href', path)
    await expect(carousel.getByRole('status')).toContainText(title)
  }

  await expectSlide(featuredSlides[0])
  await expect(carousel.locator('.featured-slide')).toHaveCount(3)
  await expect(carousel.getByRole('button')).toHaveCount(2)
  await expect(carousel.getByRole('link')).toHaveCount(1)
  await expect(carousel.locator('.featured-slide[inert]')).toHaveCount(2)
  expect(await carousel.evaluate((node) => node.previousElementSibling?.classList.contains('home-collections'))).toBe(true)
  expect(await current.evaluate((slide) => getComputedStyle(slide).animationDuration)).toBe('0.5s')
  await previous.click()
  await expectSlide(featuredSlides[2])
  await expect(previous).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expectSlide(featuredSlides[0])
  await expect(previous).toBeFocused()
  await next.evaluate((button: HTMLButtonElement) => {
    button.click()
    button.click()
    button.click()
    button.click()
  })
  await expectSlide(featuredSlides[1])
  await current.getByRole('link').focus()
  await page.keyboard.press('ArrowLeft')
  await expectSlide(featuredSlides[0])
  await expect(previous).toBeFocused()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768],
    [768, 1024], [390, 844], [360, 800]] as const
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height })
    await carousel.scrollIntoViewIfNeeded()
    await page.evaluate(() => document.fonts.ready)
    const bounds = (await carousel.boundingBox())!
    const left = (await previous.boundingBox())!
    const right = (await next.boundingBox())!
    for (const [index, slide] of featuredSlides.entries()) {
      await expectSlide(slide)
      expect(await current.evaluate((card) => getComputedStyle(card).animationName)).toBe('none')
      await current.getByRole('img').evaluate((img: HTMLImageElement) => img.decode())
      expect((await carousel.boundingBox())!.height).toBeCloseTo(bounds.height)
      expect((await previous.boundingBox())!.x).toBeCloseTo(left.x)
      expect((await next.boundingBox())!.x).toBeCloseTo(right.x)
      expect(left.x).toBeGreaterThanOrEqual(0)
      expect(right.x + right.width).toBeLessThanOrEqual(width + 1)
      expect(await current.evaluate((card) => card.scrollWidth <= card.clientWidth && card.scrollHeight <= card.clientHeight)).toBe(true)
      await expectNoOverflow(page)
      if (width === 1440 || (index === 0 && (width === 768 || width === 390))) {
        const y = await carousel.evaluate((node) => node.getBoundingClientRect().top + window.scrollY)
        await page.screenshot({
          path: 'verification/a3.3/' + slide[1].split('/').pop() + '-' + width + 'x' + height + '.png',
          fullPage: true,
          clip: { x: Math.floor(left.x), y: Math.floor(y), width: Math.ceil(right.x + right.width - left.x), height: Math.ceil(bounds.height) },
        })
      }
      await next.click()
    }
  }

  for (const [index, slide] of featuredSlides.entries()) {
    await page.goto('/')
    for (let step = 0; step < index; step++) await next.click()
    await expectSlide(slide)
    await current.getByRole('link', { name: 'View the collection' }).click()
    await expect(page).toHaveURL(slide[1])
    await expect(page.getByRole('heading', { name: slide[0], level: 1 })).toBeVisible()
    await expect(page.locator('.artwork-card')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('A3.3 touch swipes change collections and preserve vertical scrolling', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, baseURL })
  try {
    const page = await context.newPage()
    await page.goto('/')
    const carousel = page.getByRole('region', { name: 'Featured collection' })
    await carousel.scrollIntoViewIfNeeded()
    const artwork = carousel.getByRole('group').getByRole('img')
    const box = (await artwork.boundingBox())!
    const cdp = await context.newCDPSession(page)
    const y = Math.round(box.y + box.height * .65)
    async function swipe(x: number, startY: number, endX: number, endY: number) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: startY }] })
      for (let i = 1; i <= 5; i++) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove', touchPoints: [{ x: x + (endX - x) * i / 5, y: startY + (endY - startY) * i / 5 }],
        })
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe(292, y, 90, y)
    await expect(carousel.getByRole('heading', { name: 'Organic Expressions' })).toBeVisible()
    await swipe(90, y, 292, y)
    await expect(carousel.getByRole('heading', { name: 'Natural Forms' })).toBeVisible()
    const before = await page.evaluate(() => window.scrollY)
    await swipe(200, y, 200, y - 110)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
    await expect(carousel.getByRole('heading', { name: 'Natural Forms' })).toBeAttached()
  } finally {
    await context.close()
  }
})

const workshopTitles = ['The Resin Studio', 'The Paper Workshop', 'The Paint Atelier'] as const
const workshopDestinations = ['/about?workshop=resin-studio', '/about?workshop=paper-workshop', '/about?workshop=paint-atelier'] as const

test('A3.4 workshop carousels loop independently with aligned stationary content', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()) })
  await page.goto('/')
  const section = page.getByRole('region', { name: 'The hands behind the work' })
  const cards = section.getByRole('article')
  const groups = section.getByRole('group')

  await expect(cards).toHaveCount(3)
  await expect(groups).toHaveCount(3)
  await expect(section.getByRole('heading', { level: 3 })).toHaveText(workshopTitles)
  await expect(section.getByRole('button')).toHaveCount(6)
  await expect(section.getByRole('link')).toHaveCount(3)
  expect(await section.evaluate((node) => node.previousElementSibling?.classList.contains('featured-carousel'))).toBe(true)
  expect(await section.locator('img').evaluateAll((images) => new Set(images.map((image) => image.getAttribute('src'))).size)).toBe(9)
  expect(await section.locator('img[loading=lazy]').count()).toBe(9)
  await section.scrollIntoViewIfNeeded()
  await section.evaluate(async (node) => {
    await document.fonts.ready
    await Promise.all(Array.from(node.querySelectorAll('img'), (image) => image.decode()))
  })

  async function expectIndexes(indexes: readonly number[]) {
    for (const [index, activeIndex] of indexes.entries()) {
      const group = groups.nth(index)
      const images = group.locator('img')
      await expect(images).toHaveCount(3)
      await expect(images.nth(activeIndex)).toHaveAttribute('data-active', 'true')
      await expect(group.getByRole('img')).toHaveCount(1)
      const alt = await images.nth(activeIndex).getAttribute('alt')
      await expect(group.getByRole('status')).toHaveText(alt!)
    }
  }

  async function copyPositions() {
    return await cards.locator('.workshop-copy :is(h3,p,a)').evaluateAll((nodes) => nodes.map((node) => {
      const box = node.getBoundingClientRect()
      return [node.textContent, box.x, box.y + window.scrollY, box.width, box.height]
    }))
  }

  await expectIndexes([0, 0, 0])
  expect(await groups.first().getByRole('img').evaluate((img) => getComputedStyle(img).transitionDuration)).toBe('0.36s')
  const initialPositions = await copyPositions()
  for (const [index, title] of workshopTitles.entries()) {
    const previous = groups.nth(index).getByRole('button', { name: 'Previous image in ' + title })
    const next = groups.nth(index).getByRole('button', { name: 'Next image in ' + title })
    const expected = [0, 0, 0]
    await previous.click()
    expected[index] = 2
    await expectIndexes(expected)
    await expect(previous).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expectIndexes([0, 0, 0])
    await expect(previous).toBeFocused()
    await next.evaluate((button: HTMLButtonElement) => {
      button.click()
      button.click()
      button.click()
      button.click()
    })
    expected[index] = 1
    await expectIndexes(expected)
    await previous.click()
    await expectIndexes([0, 0, 0])
  }
  expect(await copyPositions()).toEqual(initialPositions)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  const viewports = [[1920, 1080, 3], [1440, 900, 3], [1280, 800, 3], [1024, 768, 3],
    [768, 1024, 2], [390, 844, 1], [360, 800, 1]] as const
  for (const [width, height, columns] of viewports) {
    await page.setViewportSize({ width, height })
    const geometry = await cards.evaluateAll((nodes) => nodes.map((node) => {
      const card = node.getBoundingClientRect()
      const media = node.querySelector('.workshop-viewport')!.getBoundingClientRect()
      const link = node.querySelector('a')!.getBoundingClientRect()
      const title = node.querySelector('h3')!.getBoundingClientRect()
      const arrows = [...node.querySelectorAll('button')].map((button) => button.getBoundingClientRect())
      return { top: card.top, width: card.width, height: card.height, cta: link.bottom, title: title.top,
        ratio: media.width / media.height, topOfCopy: title.top - media.bottom,
        fits: node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight,
        arrows: arrows.every((arrow) => arrow.left >= media.left && arrow.right <= media.right
          && Math.abs((arrow.top + arrow.bottom - media.top - media.bottom) / 2) < 1),
      }
    }))
    const first = geometry[0]!
    expect(geometry.filter((card) => Math.abs(card.top - first.top) < 1)).toHaveLength(columns)
    for (const [index, card] of geometry.entries()) {
      const row = geometry[Math.floor(index / columns) * columns]!
      expect(Math.abs(card.width - first.width)).toBeLessThan(1)
      expect(Math.abs(card.height - first.height)).toBeLessThan(1)
      expect(Math.abs(card.cta - row.cta)).toBeLessThan(1)
      expect(Math.abs(card.title - row.title)).toBeLessThan(1)
      expect(card.ratio).toBeCloseTo(4 / 3, 2)
      expect(card.topOfCopy).toBeGreaterThan(0)
      expect(card.fits && card.arrows).toBe(true)
    }
    await expectNoOverflow(page)
    expect(await groups.first().getByRole('img').evaluate((img) => getComputedStyle(img).transitionDuration)).toBe('0s')
    if ([1440, 768, 390].includes(width)) {
      await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
      await section.screenshot({ path: 'verification/a3.4/workshops-' + width + 'x' + height + '.png' })
    }
    if (width === 1440) {
      await groups.nth(0).getByRole('button', { name: /next/i }).click()
      await groups.nth(1).getByRole('button', { name: /previous/i }).click()
      await groups.nth(2).getByRole('button', { name: /next/i }).click()
      await expectIndexes([1, 2, 1])
      await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
      await section.screenshot({ path: 'verification/a3.4/workshops-mixed-1440x900.png' })
      await groups.nth(0).getByRole('button', { name: /previous/i }).click()
      await groups.nth(1).getByRole('button', { name: /next/i }).click()
      await groups.nth(2).getByRole('button', { name: /previous/i }).click()
    }
  }

  for (const [index, path] of workshopDestinations.entries()) {
    const link = cards.nth(index).getByRole('link')
    await expect(link).toHaveAttribute('href', path)
    await link.click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { name: workshopTitles[index], level: 1 })).toBeVisible()
    await page.goBack()
  }
  expect(errors).toEqual([])
})

test('A3.4 mobile swipes are independent and leave vertical scrolling available', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, baseURL, reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.goto('/')
    const section = page.getByRole('region', { name: 'The hands behind the work' })
    const groups = section.getByRole('group')
    const cdp = await context.newCDPSession(page)
    async function swipe(x: number, y: number, dx: number, dy: number) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (let step = 1; step <= 5; step++) {
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove', touchPoints: [{ x: x + dx * step / 5, y: y + dy * step / 5 }],
        })
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    for (let active = 0; active < workshopTitles.length; active++) {
      const viewport = groups.nth(active).locator('.workshop-viewport')
      await viewport.evaluate((node) => node.scrollIntoView({ block: 'center' }))
      const box = (await viewport.boundingBox())!
      const y = Math.round(box.y + box.height * .35)
      await swipe(290, y, -190, 0)
      for (let index = 0; index < workshopTitles.length; index++) {
        await expect(groups.nth(index).locator('img').nth(index === active ? 1 : 0)).toHaveAttribute('data-active', 'true')
      }
      await swipe(100, y, 190, 0)
      await expect(groups.nth(active).locator('img').first()).toHaveAttribute('data-active', 'true')
    }
    const viewport = groups.first().locator('.workshop-viewport')
    await viewport.evaluate((node) => node.scrollIntoView({ block: 'center' }))
    const box = (await viewport.boundingBox())!
    const before = await page.evaluate(() => window.scrollY)
    await swipe(200, Math.round(box.y + box.height * .7), 0, -125)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
    await expect(section.locator('.workshop-viewport img:first-child[data-active=true]')).toHaveCount(3)
  } finally {
    await context.close()
  }
})

test('A3.5 closing sections match the intended order and validate the newsletter locally', async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const closing = page.locator('.home-closing')
  const studio = page.getByRole('region', { name: 'Bridging raw craft and quiet luxury' })
  const benefits = page.getByRole('region', { name: 'Customer benefits' })
  const newsletter = page.getByRole('region', { name: 'Stay in the Art Loop' })
  const email = newsletter.getByRole('textbox', { name: 'Newsletter email address' })
  const subscribe = newsletter.getByRole('button', { name: 'Subscribe' })
  const story = studio.getByRole('link', { name: 'Discover our story' })

  await expect(closing.locator(':scope > section')).toHaveCount(3)
  await expect(closing.locator(':scope > section > .container h2')).toHaveText([
    'Bridging raw craft and quiet luxury', 'Customer benefits', 'Stay in the Art Loop',
  ])
  await expect(studio.locator('strong')).toHaveText('raw craft')
  await expect(studio.locator('img')).toHaveCount(0)
  await expect(benefits.getByRole('heading', { level: 3 })).toHaveText(['Packed with care', 'Secure checkout', 'Made to last'])
  await expect(benefits.locator('svg[aria-hidden=true]')).toHaveCount(3)
  await expect(newsletter).toHaveCount(1)
  await expect(story).toHaveAttribute('href', '/about')
  await expect(email).toHaveAttribute('type', 'email')
  await expect(email).toHaveAttribute('placeholder', 'Enter your email address')
  expect(await closing.evaluate((node) => node.previousElementSibling?.classList.contains('craftsmanship'))).toBe(true)

  const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768],
    [768, 1024], [390, 844], [360, 800]] as const
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    const items = await benefits.getByRole('listitem').evaluateAll((nodes) => nodes.map((node) => {
      const box = node.getBoundingClientRect()
      return { x: box.x, y: box.y, width: box.width, fits: node.scrollWidth <= node.clientWidth }
    }))
    const first = items[0]!
    const stacked = width <= 620
    expect(new Set(items.map(({ y }) => y)).size).toBe(stacked ? 3 : 1)
    expect(new Set(items.map(({ x }) => x)).size).toBe(stacked ? 1 : 3)
    for (const item of items) {
      expect(item.fits).toBe(true)
      expect(Math.abs(item.width - first.width)).toBeLessThan(1)
    }
    const inputBox = (await email.boundingBox())!
    const buttonBox = (await subscribe.boundingBox())!
    expect(inputBox.height).toBeGreaterThanOrEqual(44)
    expect(buttonBox.height).toBeCloseTo(inputBox.height)
    if (stacked) {
      expect(buttonBox.y).toBeGreaterThan(inputBox.y + inputBox.height)
    } else {
      expect(buttonBox.y).toBeCloseTo(inputBox.y)
      expect(buttonBox.x).toBeGreaterThan(inputBox.x + inputBox.width)
    }
    const newsletterBox = (await newsletter.boundingBox())!
    const footerBox = (await page.getByRole('contentinfo').boundingBox())!
    expect(Math.abs(footerBox.y - newsletterBox.y - newsletterBox.height)).toBeLessThan(1)
    await expectNoOverflow(page)
    if ([1440, 768, 390].includes(width)) {
      await closing.screenshot({ path: 'verification/a3.5/home-closing-' + width + 'x' + height + '.png' })
    }
    if (width === 1440) {
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (image) => {
          image.loading = 'eager'
          return image.decode()
        }))
        window.scrollTo(0, 0)
      })
      await page.screenshot({ path: 'verification/a3.5/homepage-1440x900.png', fullPage: true })
    }
  }

  const url = page.url()
  const storageBefore = await page.evaluate(() => [Object.entries(localStorage), Object.entries(sessionStorage)])
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await story.focus()
  await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  expect(await email.evaluate((input) => getComputedStyle(input).outlineStyle)).toBe('solid')
  await expect(newsletter.getByRole('status')).toContainText('subscriptions are unavailable')
  await subscribe.click()
  expect(await email.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true)
  await email.fill('invalid')
  await subscribe.click()
  expect(await email.evaluate((input: HTMLInputElement) => input.validity.typeMismatch)).toBe(true)
  await expect(email).toHaveValue('invalid')
  await email.fill('reader@example.com')
  await page.keyboard.press('Enter')
  await expect(email).toHaveValue('')
  await expect(newsletter.getByRole('status')).toContainText('The email field was cleared.')
  await expect(page).toHaveURL(url)
  expect(requests).toEqual([])
  expect(await page.evaluate(() => [Object.entries(localStorage), Object.entries(sessionStorage)])).toEqual(storageBefore)
  await story.click()
  await expect(page).toHaveURL('/about')
  await expect(page.getByRole('heading', { name: 'The Studio', level: 1 })).toBeVisible()
  expect(errors).toEqual([])
})

test('A3.5.1 shows the approved homepage order without the legacy product section', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('main')
  const hero = main.locator('.home-hero')
  const collections = main.locator('.home-collections')
  await expect(page.getByRole('banner').locator('.store-announcement')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeVisible()
  await expect(main.getByRole('heading', { name: /^(new|new arrivals)$/i })).toHaveCount(0)
  await expect(main.locator('.artwork-card')).toHaveCount(0)
  expect(await main.evaluate((node) => [...node.children].map((child) => child.classList.contains('featured-carousel')
    ? 'featured-carousel' : child.className))).toEqual([
    'home-hero', 'home-collections', 'featured-carousel', 'craftsmanship', 'home-closing',
  ])
  expect(await main.locator('.home-closing').evaluate((node) => [...node.children].map((child) => child.className)))
    .toEqual(['studio-intro', 'customer-benefits', 'newsletter'])

  for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]] as const) {
    await page.setViewportSize({ width, height })
    await expect(collections.getByRole('article')).toHaveCount(6)
    const heroBox = (await hero.boundingBox())!
    const collectionsBox = (await collections.boundingBox())!
    expect(Math.abs(collectionsBox.y - heroBox.y - heroBox.height)).toBeLessThan(1)
    await expectNoOverflow(page)
  }

  await hero.getByRole('link', { name: 'Explore the art' }).click()
  await expect(page).toHaveURL('/shop')
  await expect(page.getByRole('link', { name: 'Luminous Path' })).toBeVisible()
})
