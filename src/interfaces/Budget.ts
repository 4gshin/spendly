import type { Currency } from './Currency'

export interface Budget {
  id: string
  category: string
  limit: number
  month: string
  currency: Currency
}
