import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Currency } from '../interfaces/Currency'
import type { Transaction } from '../interfaces/Transaction'
import { currentMonth, formatMonth, getFinancialTotals, transactionsForMonth } from '../utils/finance'
import { formatMoney } from '../utils/formatters'

interface Props {
  transactions: Transaction[]
  currency: Currency
}

export default function CashFlowOverview({ transactions, currency }: Props) {
  const month = currentMonth()
  const { income, expenses, balance } = getFinancialTotals(transactionsForMonth(transactions, month))
  const max = Math.max(income, expenses)
  const rows = [
    { label: 'Income', amount: income, icon: ArrowDownLeft, color: 'text-app-success', bar: 'bg-emerald-400' },
    { label: 'Expenses', amount: expenses, icon: ArrowUpRight, color: 'text-app-danger', bar: 'bg-rose-400' },
  ]

  return (
    <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6" aria-label="Current month cash flow">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">This month</h3>
          <p className="mt-1 text-xs text-app-muted">{formatMonth(month)}</p>
        </div>
        <Link to="/analytics" className="flex items-center gap-1 text-xs font-medium text-app-success hover:underline">
          View analytics <ChevronRight size={15} />
        </Link>
      </div>
      <div className="mt-5 space-y-4">
        {rows.map(({ label, amount, icon: Icon, color, bar }) => (
          <div key={label}>
            <div className="mb-2 flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 text-app-muted"><Icon size={16} className={color} />{label}</span>
              <span className="break-all text-right font-semibold tabular-nums">{formatMoney(amount, currency)}</span>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-app-foreground/5">
              <div className={'h-full rounded-full ' + bar} style={{ width: (max ? amount / max * 100 : 0) + '%' }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-app-foreground/10 pt-4 text-sm">
        <span className="text-app-muted">Monthly net cash flow</span>
        <span className={'font-semibold tabular-nums ' + (balance < 0 ? 'text-app-danger' : 'text-app-success')}>{formatMoney(balance, currency)}</span>
      </div>
    </section>
  )
}
