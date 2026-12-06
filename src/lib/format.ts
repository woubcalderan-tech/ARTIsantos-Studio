import type { Money } from '../domain/types/studio'

export const usd = (cents: number): Money => ({ cents, currency: 'USD' })
export const formatMoney = ({ cents, currency }: Money) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100)

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(value))
