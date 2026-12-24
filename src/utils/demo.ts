import type { Currency } from '../interfaces/Currency'
import type { DemoWorkspace } from '../interfaces/DemoWorkspace'
import type { Transaction } from '../interfaces/Transaction'
import { currentMonth, offsetMonth } from './finance'
import { getToday } from './formatters'

const profiles: Record<Currency, number> = {
  TRY: 18000,
  USD: 850,
  EUR: 750,
  AZN: 1100,
}

function relativeDate(offset: number) {
  const [year, month, day] = getToday().split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + offset)).toISOString().slice(0, 10)
}

function sampleDate(month: string, day: number) {
  const availableDay = month === currentMonth() ? Number(getToday().slice(-2)) : 28
  return month + '-' + String(Math.min(day, availableDay)).padStart(2, '0')
}

function amountFor(base: number, fraction: number) {
  return Math.round(base * fraction * 100) / 100
}

export function createDemoWorkspace(): DemoWorkspace {
  const workspace: DemoWorkspace = { transactions: [], subscriptions: [], budgets: [] }
  const month = currentMonth()

  for (const currency of Object.keys(profiles) as Currency[]) {
    const base = profiles[currency]

    for (let index = 0; index < 6; index++) {
      const period = offsetMonth(month, index - 5)
      const variation = [0.84, 1.06, 0.73, 1.12, 0.92, 1][index]
      const entries: { title: string; type: Transaction['type']; category: string; fraction: number; day: number; paymentMethod: string }[] = [
        { title: 'Monthly income', type: 'income', category: 'Salary', fraction: [0.9, 1, 0.95, 1.08, 1, 1][index], day: 1, paymentMethod: 'Bank Transfer' },
        { title: 'Groceries & cafes', type: 'expense', category: 'Food & Drinks', fraction: 0.18 * variation, day: 7, paymentMethod: 'Card' },
        { title: 'Public transport', type: 'expense', category: 'Transport', fraction: 0.05 * variation, day: 10, paymentMethod: 'Card' },
        { title: 'Shopping', type: 'expense', category: 'Shopping', fraction: 0.12 * variation, day: 14, paymentMethod: 'Card' },
        { title: 'Music & streaming', type: 'expense', category: 'Subscriptions', fraction: 0.04, day: 16, paymentMethod: 'Card' },
        { title: 'Utilities', type: 'expense', category: 'Bills', fraction: 0.17 * variation, day: 20, paymentMethod: 'Bank Transfer' },
        { title: 'Weekend plans', type: 'expense', category: 'Entertainment', fraction: 0.07 * variation, day: 24, paymentMethod: 'Cash' },
      ]
      entries.forEach((entry, entryIndex) => {
        workspace.transactions.push({
          id: 'demo-' + currency + '-' + period + '-' + entryIndex,
          title: entry.title,
          type: entry.type,
          amount: amountFor(base, entry.fraction),
          category: entry.category,
          date: sampleDate(period, entry.day),
          paymentMethod: entry.paymentMethod,
          currency,
          note: 'Sample transaction',
        })
      })
    }

    const services = [
      { name: 'Music premium', category: 'Entertainment', fraction: 0.008, offset: 2, cycle: 'monthly' as const, status: 'active' as const },
      { name: 'Streaming plan', category: 'Entertainment', fraction: 0.018, offset: 8, cycle: 'monthly' as const, status: 'active' as const },
      { name: 'Cloud storage', category: 'Cloud & Hosting', fraction: 0.012, offset: -2, cycle: 'monthly' as const, status: 'active' as const },
      { name: 'Developer tools', category: 'Productivity', fraction: 0.08, offset: 40, cycle: 'yearly' as const, status: 'paused' as const },
    ]
    services.forEach((service, index) => {
      const nextBillingDate = relativeDate(service.offset)
      workspace.subscriptions.push({
        id: 'demo-sub-' + currency + '-' + index,
        name: service.name,
        amount: amountFor(base, service.fraction),
        currency,
        billingCycle: service.cycle,
        nextBillingDate,
        billingDay: Number(nextBillingDate.slice(-2)),
        category: service.category,
        paymentMethod: 'Card',
        status: service.status,
      })
    })

    const limits = [
      { category: 'Food & Drinks', fraction: 0.16 },
      { category: 'Transport', fraction: 0.07 },
      { category: 'Shopping', fraction: 0.14 },
      { category: 'Subscriptions', fraction: 0.06 },
    ]
    limits.forEach((entry, index) => {
      workspace.budgets.push({
        id: 'demo-budget-' + currency + '-' + index,
        category: entry.category,
        limit: amountFor(base, entry.fraction),
        month,
        currency,
      })
    })
  }

  workspace.transactions.sort((a, b) => b.date.localeCompare(a.date))
  return workspace
}
