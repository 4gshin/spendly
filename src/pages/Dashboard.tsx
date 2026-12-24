import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react'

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
      color: balance < 0 ? 'text-red-400' : 'text-white',
    },
    {
      title: 'Total Income',
      amount: income,
      icon: ArrowDownLeft,
      color: 'text-emerald-400',
    },
    {
      title: 'Total Expenses',
      amount: expenses,
      icon: ArrowUpRight,
      color: 'text-red-400',
    },
  ]

  return (
    <div className="space-y-8">
      <header>
        <p className="mb-2 text-sm text-slate-400">
          Personal Finance
        </p>

        <h2 className="text-3xl font-bold tracking-tight">
          Overview
        </h2>

        <p className="mt-2 text-slate-400">
          Track and manage your financial activity.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-3">
        {cards.map(({ title, amount, icon: Icon, color }) => (
          <article
            key={title}
            className="rounded-2xl border border-white/10 bg-[#151b24] p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-slate-400">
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

      <section className="rounded-2xl border border-white/10 bg-[#151b24] p-6">
        <h3 className="text-lg font-semibold">
          Recent Transactions
        </h3>

        {transactions.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Wallet size={32} className="mx-auto mb-4" />
            <p>No {currency} transactions yet.</p>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-white/10">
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
                    <p className="text-sm text-slate-400">
                      {transaction.category}
                    </p>
                  </div>

                  <span
                    className={
                      transaction.type === 'income'
                        ? 'text-emerald-400'
                        : 'text-red-400'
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