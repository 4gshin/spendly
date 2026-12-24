import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import type { Subscription } from '../interfaces/Subscription'
import type { Budget } from '../interfaces/Budget'
import BudgetOverview from '../components/BudgetOverview'
import { getFinancialTotals } from '../utils/finance'
import SubscriptionOverview from '../components/SubscriptionOverview'
import { formatMoney } from '../utils/formatters'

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
    },
    {
      title: 'Total Income',
      amount: income,
      icon: ArrowDownLeft,
      color: 'text-app-success',
    },
    {
      title: 'Total Expenses',
      amount: expenses,
      icon: ArrowUpRight,
      color: 'text-app-danger',
    },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">
          Overview
        </h2>

        <p className="mt-2 text-app-muted">
          Track and manage your financial activity.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-3">
        {cards.map(({ title, amount, icon: Icon, color }) => (
          <article
            key={title}
            className="rounded-2xl border border-app-foreground/10 bg-app-panel p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-app-muted">
                {title}
              </p>

              <Icon size={21} className={color} />
            </div>

            <h3 className={`text-3xl font-semibold ${color}`}>
              {formatMoney(amount, currency)}
            </h3>
          </article>
        ))}
      </section>

      <SubscriptionOverview subscriptions={subscriptions} currency={currency} />
      <BudgetOverview budgets={budgets} transactions={transactions} currency={currency} />

      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Recent Transactions</h3>
          <Link to="/transactions" className="flex items-center gap-1 text-xs font-medium text-app-success hover:underline">View transactions <ChevronRight size={15} /></Link>
        </div>

        {transactions.length === 0 ? (
          <div className="py-16 text-center text-app-muted">
            <Wallet size={32} className="mx-auto mb-4" />
            <p>No {currency} transactions yet.</p>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-app-foreground/10">
            {[...transactions]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)
              .map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between py-4"
                >
                  <div>
                    <p>{transaction.title}</p>
                    <p className="text-sm text-app-muted">
                      {transaction.category}
                    </p>
                  </div>

                  <span
                    className={
                      transaction.type === 'income'
                        ? 'text-app-success'
                        : 'text-app-danger'
                    }
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatMoney(transaction.amount, currency)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </section>
    </div>
  )
}