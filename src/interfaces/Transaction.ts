import type { Currency } from './Currency'

export interface Transaction {
  id: string
  title: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
  paymentMethod: string
  currency?: Currency
  note?: string
}