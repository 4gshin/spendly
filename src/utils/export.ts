import type { Transaction } from '../interfaces/Transaction'
import { getToday } from './formatters'

// Quote every CSV field and prevent spreadsheet formula interpretation of user text.
function csvCell(value: string | number) {
  let text = String(value)
  if (typeof value === 'string' && (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text))) {
    text = "'" + text
  }
  return '"' + text.replaceAll('"', '""') + '"'
}

export function transactionsToCsv(transactions: Transaction[]) {
  const header = ['Date', 'Title', 'Type', 'Amount', 'Currency', 'Category', 'Payment method', 'Note']
  const rows = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => [
    entry.date,
    entry.title,
    entry.type,
    entry.amount,
    entry.currency ?? 'TRY',
    entry.category,
    entry.paymentMethod,
    entry.note ?? '',
  ] as const)

  return '\uFEFF' + [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function exportTransactionsCsv(transactions: Transaction[], isDemo: boolean) {
  const blob = new Blob([transactionsToCsv(transactions)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'spendly-' + (isDemo ? 'demo-' : '') + 'transactions-' + getToday() + '.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
