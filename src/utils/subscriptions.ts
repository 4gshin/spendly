import type { BillingCycle, Subscription } from '../interfaces/Subscription'
import { getToday } from './formatters'

function dateParts(date: string) {
  return date.split('-').map(Number)
}

function utcDate(date: string) {
  const [year, month, day] = dateParts(date)
  return Date.UTC(year, month - 1, day)
}

export function daysUntil(date: string, today = getToday()) {
  return Math.round((utcDate(date) - utcDate(today)) / 86_400_000)
}

export function advanceBillingDate(
  date: string,
  cycle: BillingCycle,
  billingDay: number,
) {
  const [year, month] = dateParts(date)
  const target = new Date(Date.UTC(year, month - 1 + (cycle === 'monthly' ? 1 : 12), 1))
  const targetYear = target.getUTCFullYear()
  const targetMonth = target.getUTCMonth()
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate()
  const day = Math.min(billingDay, lastDay)

  return [
    targetYear,
    String(targetMonth + 1).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-')
}

export function formatBillingDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate(date))
}

export function getSubscriptionSummary(subscriptions: Subscription[], today = getToday()) {
  const active = subscriptions.filter((item) => item.status === 'active')
  const monthly = active.reduce(
    (sum, item) => sum + (item.billingCycle === 'monthly' ? item.amount : item.amount / 12),
    0,
  )
  const yearly = active.reduce(
    (sum, item) => sum + (item.billingCycle === 'monthly' ? item.amount * 12 : item.amount),
    0,
  )
  const dueSoon = active.filter((item) => daysUntil(item.nextBillingDate, today) <= 7)
  return { activeCount: active.length, monthly, yearly, dueSoon }
}
