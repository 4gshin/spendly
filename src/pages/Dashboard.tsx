import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  CalendarDays,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import type { Subscription } from '../interfaces/Subscription'
import type { Budget } from '../interfaces/Budget'
import BudgetOverview from '../components/BudgetOverview'
import CashFlowOverview from '../components/CashFlowOverview'
import { getFinancialTotals } from '../utils/finance'
import SubscriptionOverview from '../components/SubscriptionOverview'
import { formatMoney, formatDate, getToday } from '../utils/formatters'

interface DashboardProps {
  transactions: Transaction[]
  subscriptions: Subscription[]
  budgets: Budget[]
  currency: Currency
}

export default function Dashboard({
  transactions,
  subscriptions,
  budgets,
  currency,
}: DashboardProps) {
  const { income, expenses, balance } = getFinancialTotals(transactions)

  const cards = [
    {
      title: 'Total Balance',
      amount: balance,
      icon: Wallet,
      color: balance < 0 ? 'text-app-danger' : 'text-app-foreground',
      iconColor: 'text-app-success bg-emerald-400/10',
      featured: true,
    },
    {
      title: 'Total Income',
      amount: income,
      icon: ArrowDownLeft,
      color: 'text-app-success',
      iconColor: 'text-app-success bg-emerald-400/10',
      featured: false,
    },
    {
      title: 'Total Expenses',
      amount: expenses,
      icon: ArrowUpRight,
      color: 'text-app-danger',
      iconColor: 'text-app-danger bg-rose-400/10',
      featured: false,
    },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-app-muted">
            <CalendarDays size={15} />
            <time dateTime={getToday()}>{formatDate(getToday())}</time>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
          <p className="mt-2 text-sm text-app-muted">Your finances at a glance.</p>
        </div>
        <Link to="/transactions?new=1"
          className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#0b0f14] transition-colors hover:bg-emerald-300">
          <Plus size={19} /> Add transaction
        </Link>
      </header>

      <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-[1.25fr_1fr_1fr]" aria-label="All-time account totals">
        {cards.map(({ title, amount, icon: Icon, color, iconColor, featured }) => (
          <article key={title}
            className={'min-w-0 rounded-2xl border p-5 sm:p-6 ' + (featured ? 'border-emerald-400/25 bg-gradient-to-br from-app-glow to-app-panel' : 'border-app-foreground/10 bg-app-panel')}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-sm text-app-muted">{title}</p>
              <div className={'shrink-0 rounded-xl p-2.5 ' + iconColor}><Icon size={20} /></div>
            </div>
            <h3 className={'break-all text-2xl font-semibold tracking-tight tabular-nums 2xl:text-3xl ' + color}>
              {formatMoney(amount, currency)}
            </h3>
            <p className="mt-2 text-xs text-app-muted">All time · {currency}</p>
          </article>
        ))}
      </section>

      <BudgetOverview budgets={budgets} transactions={transactions} currency={currency} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <CashFlowOverview transactions={transactions} currency={currency} />
          <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold">Recent Transactions</h3>
              <Link to="/transactions" className="flex items-center gap-1 text-xs font-medium text-app-success hover:underline">View transactions <ChevronRight size={15} /></Link>
            </div>

            {transactions.length === 0 ? (
              <div className="py-10 text-center text-app-muted">
                <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-app-foreground/5"><Wallet size={24} /></div>
                <p className="text-sm">No {currency} transactions yet.</p>
                <Link to="/transactions?new=1" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-app-success hover:underline">
                  Add your first transaction <ChevronRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-app-foreground/10">
                {[...transactions]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 5)
                  .map((transaction) => {
                    const isIncome = transaction.type === 'income'
                    return (
                      <div key={transaction.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className={'shrink-0 rounded-xl p-2.5 ' + (isIncome ? 'bg-emerald-400/10 text-app-success' : 'bg-rose-400/10 text-app-danger')}>
                            {isIncome ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium" title={transaction.title}>{transaction.title}</p>
                            <p className="mt-1 text-xs text-app-muted">{transaction.category} · {formatDate(transaction.date)}</p>
                          </div>
                        </div>
                        <span className={'max-w-[46%] break-all text-right text-sm font-semibold tabular-nums ' + (isIncome ? 'text-app-success' : 'text-app-danger')}>
                          {isIncome ? '+' : '-'}{formatMoney(transaction.amount, currency)}
                        </span>
                      </div>
                    )
                  })}
              </div>
            )}
          </section>
        </div>
        <SubscriptionOverview subscriptions={subscriptions} currency={currency} />
      </div>
    </div>
  )
}
