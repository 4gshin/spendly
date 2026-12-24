import type { Budget } from '../interfaces/Budget'
import type { Transaction } from '../interfaces/Transaction'
import { moneySum, transactionsForMonth } from './finance'

export function getBudgetProgress(budgets: Budget[], transactions: Transaction[], month: string) {
  const expenses = transactionsForMonth(transactions, month).filter((item) => item.type === 'expense')
  return budgets.filter((budget) => budget.month === month).map((budget) => {
    const spent = moneySum(expenses.filter((item) => item.category === budget.category).map((item) => item.amount))
    const remaining = moneySum([budget.limit, -spent])
    const percentage = budget.limit > 0 ? spent / budget.limit * 100 : 0
    const status: 'over' | 'limit' | 'near' | 'healthy' = remaining < 0 ? 'over' : percentage >= 100 ? 'limit' : percentage >= 80 ? 'near' : 'healthy'
    return { ...budget, spent, remaining, percentage, status }
  })
}

export function getBudgetTotals(progress: ReturnType<typeof getBudgetProgress>) {
  const limit = moneySum(progress.map((item) => item.limit))
  const spent = moneySum(progress.map((item) => item.spent))
  return {
    limit,
    spent,
    remaining: moneySum([limit, -spent]),
    overCount: progress.filter((item) => item.status === 'over').length,
  }
}
