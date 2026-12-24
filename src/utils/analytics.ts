import type { Transaction } from '../interfaces/Transaction'
import { formatMonth, getFinancialTotals, moneySum, offsetMonth, transactionsForMonth } from './finance'

export function getMonthlyTrend(transactions: Transaction[], endMonth: string, count = 6) {
  return Array.from({ length: count }, (_, index) => {
    const month = offsetMonth(endMonth, index - count + 1)
    const { income, expenses } = getFinancialTotals(transactionsForMonth(transactions, month))
    return { month, label: formatMonth(month, true), income, expenses }
  })
}

export function getExpenseBreakdown(transactions: Transaction[]) {
  const groups = new Map<string, number[]>()
  for (const item of transactions) {
    if (item.type !== 'expense') continue
    const amounts = groups.get(item.category) ?? []
    amounts.push(item.amount)
    groups.set(item.category, amounts)
  }

  return [...groups].map(([category, amounts]) => ({
    category,
    amount: moneySum(amounts),
  })).sort((a, b) => b.amount - a.amount)
}
