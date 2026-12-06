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

it('clearly disables newsletter enrollment', () => {
  render(<NewsletterSection />)
  expect((screen.getByRole('textbox', { name: 'Newsletter email address' }) as HTMLInputElement).disabled).toBe(true)
  expect((screen.getByRole('button', { name: 'Subscribe' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText(/subscriptions are unavailable/)).toBeTruthy()
})
