import { ChevronRight, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Budget } from '../interfaces/Budget'
import type { Currency } from '../interfaces/Currency'
import type { Transaction } from '../interfaces/Transaction'
import { currentMonth, formatMonth } from '../utils/finance'
import { formatMoney } from '../utils/formatters'
import { getBudgetProgress, getBudgetTotals } from '../utils/budgets'
import BudgetMeter from './BudgetMeter'

interface Props {
  budgets: Budget[]
  transactions: Transaction[]
  currency: Currency
}

export default function BudgetOverview({ budgets, transactions, currency }: Props) {
  const month = currentMonth()
  const progress = getBudgetProgress(budgets, transactions, month)
  if (!progress.length) return null
  const { spent, limit, overCount } = getBudgetTotals(progress)

  return (
    <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-3 text-app-success"><Target size={20} /></div>
          <div>
            <h3 className="font-semibold">Budget watch</h3>
            <p className="mt-1 text-xs text-app-muted">{formatMonth(month)} · {formatMoney(spent, currency)} of {formatMoney(limit, currency)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {overCount > 0 && <span className="rounded-full bg-red-400/10 px-3 py-1 text-xs text-app-danger">{overCount} over budget</span>}
          <Link to="/budgets" className="flex items-center gap-1 text-xs font-medium text-app-success hover:text-app-success">View budgets <ChevronRight size={15} /></Link>
        </div>
      </div>
      <div className="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
        {[...progress].sort((a, b) => b.percentage - a.percentage).slice(0, 3).map((item) => (
          <div key={item.id}>
            <div className="mb-2 flex justify-between gap-2 text-sm">
              <p>{item.category}</p>
              <p className={item.remaining < 0 ? 'text-app-danger' : 'text-app-muted'}>{Math.round(item.percentage)}%</p>
            </div>
            <BudgetMeter label={item.category + ' budget'} percentage={item.percentage} />
          </div>
        ))}
      </div>
    </section>
  )
}
