import type { Currency } from './Currency'

export type BillingCycle = 'monthly' | 'yearly'

export interface Subscription {
  id: string
  name: string
  amount: number
  currency: Currency
  billingCycle: BillingCycle
  nextBillingDate: string
  billingDay: number
  category: string
  paymentMethod: string
  status: 'active' | 'paused'
}

export type SubscriptionDraft = Omit<Subscription, 'id' | 'currency' | 'status'>
