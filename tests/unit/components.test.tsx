import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { ArtworkCard } from '../../src/components/storefront/gallery'
import { HelloSlides } from './fixtures'
import { NewsletterSection } from '../../src/components/storefront/editorial'
import { artworks } from '../../src/data/fixtures/catalog'

afterEach(cleanup)

it('displays inquiry pricing without a monetary amount and exposes the artwork link', () => {
  const artwork = artworks.find(({ slug }) => slug === 'coastal-light')!
  render(<MemoryRouter><ArtworkCard artwork={artwork} /></MemoryRouter>)
  const card = within(screen.getByRole('article'))
  expect(card.getByText('Price upon request')).toBeTruthy()
  expect(card.queryByText(/\$0/)).toBeNull()
  expect(card.getByRole('link', { name: 'Coastal Light' }).getAttribute('href')).toBe('/artwork/coastal-light')
  expect((card.getByRole('button', { name: /favorites unavailable/i }) as HTMLButtonElement).disabled).toBe(true)
})

it('moves between carousel slides and wraps without autoplay', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter><HelloSlides /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'First slide' })).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Previous slide' }))
  expect(screen.getByRole('heading', { name: 'Second slide' })).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Next slide' }))
  expect(screen.getByRole('heading', { name: 'First slide' })).toBeTruthy()
})

it('validates email input and clears a valid preview submission without reporting enrollment', async () => {
  const user = userEvent.setup()
  render(<NewsletterSection />)
  const email = screen.getByRole('textbox', { name: 'Newsletter email address' }) as HTMLInputElement
  const subscribe = screen.getByRole('button', { name: 'Subscribe' })
  const status = screen.getByRole('status')
  expect(status.textContent).toMatch(/subscriptions are unavailable/)
  expect(email.validity.valueMissing).toBe(true)
  await user.type(email, 'invalid')
  await user.click(subscribe)
  expect(email.validity.typeMismatch).toBe(true)
  expect(email.value).toBe('invalid')
  await user.clear(email)
  await user.type(email, 'reader@example.com')
  expect(email.validity.valid).toBe(true)
  await user.click(subscribe)
  expect(email.value).toBe('')
  expect(status.textContent).toMatch(/subscriptions are unavailable.*email field was cleared/)
})
