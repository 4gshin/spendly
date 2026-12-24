import type { Transaction } from '../interfaces/Transaction'
import { getToday } from './formatters'

export function currentMonth() {
  return getToday().slice(0, 7)
}

export function formatMonth(month: string, short = false) {
  return new Intl.DateTimeFormat('en-GB', {
    month: short ? 'short' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(month + '-01T00:00:00Z'))
}

export function offsetMonth(month: string, offset: number) {
  const [year, number] = month.split('-').map(Number)
  const date = new Date(Date.UTC(year, number - 1 + offset, 1))
  return date.toISOString().slice(0, 7)
}

export function transactionsForMonth(transactions: Transaction[], month: string) {
  return transactions.filter((item) => item.date.startsWith(month + '-'))
}

export function moneySum(amounts: number[]) {
  return amounts.reduce((sum, amount) => sum + Math.round(amount * 100), 0) / 100
}

export function getFinancialTotals(transactions: Transaction[]) {
  const income = moneySum(transactions.filter((item) => item.type === 'income').map((item) => item.amount))
  const expenses = moneySum(transactions.filter((item) => item.type === 'expense').map((item) => item.amount))
  return { income, expenses, balance: moneySum([income, -expenses]) }
}
