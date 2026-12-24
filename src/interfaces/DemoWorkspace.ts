import type { Budget } from './Budget'
import type { Subscription } from './Subscription'
import type { Transaction } from './Transaction'

export interface DemoWorkspace {
  transactions: Transaction[]
  subscriptions: Subscription[]
  budgets: Budget[]
}
