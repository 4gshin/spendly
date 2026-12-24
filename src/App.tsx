import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Subscriptions from './pages/Subscriptions'
import Budgets from './pages/Budgets'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { Transaction } from './interfaces/Transaction'
import type { Currency } from './interfaces/Currency'
import type { Subscription } from './interfaces/Subscription'
import type { Budget } from './interfaces/Budget'
import { getToday } from './utils/formatters'
import { advanceBillingDate } from './utils/subscriptions'

const Analytics = lazy(() => import('./pages/Analytics'))

function FeaturePage({ title }: { title: string }) {
  return (
    <section>
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="mt-3 text-slate-400">
        Coming soon.
      </p>
    </section>
  )
}

function App() {
  const [transactions, setTransactions] =
    useLocalStorage<Transaction[]>('spendly-transactions', [])

  const [currency, setCurrency] =
    useLocalStorage<Currency>('spendly-currency', 'TRY')

  const [subscriptions, setSubscriptions] =
    useLocalStorage<Subscription[]>('spendly-subscriptions', [])

  const [budgets, setBudgets] =
    useLocalStorage<Budget[]>('spendly-budgets', [])

  const currencyBudgets = budgets.filter((item) => item.currency === currency)

  const currencySubscriptions = subscriptions.filter(
    (item) => item.currency === currency
  )

  function recordSubscriptionPayment(subscription: Subscription) {
    if (subscription.status !== 'active') return

    const payment: Transaction = {
      id: 'subscription:' + subscription.id + ':' + subscription.nextBillingDate,
      title: subscription.name,
      amount: subscription.amount,
      type: 'expense',
      category: 'Subscriptions',
      date: getToday(),
      paymentMethod: subscription.paymentMethod,
      currency: subscription.currency,
      note: 'Subscription renewal for ' + subscription.nextBillingDate,
    }

    setTransactions((previous) =>
      previous.some((item) => item.id === payment.id) ? previous : [payment, ...previous]
    )
    setSubscriptions((previous) => previous.map((item) =>
      item.id === subscription.id && item.nextBillingDate === subscription.nextBillingDate
        ? { ...item, nextBillingDate: advanceBillingDate(item.nextBillingDate, item.billingCycle, item.billingDay) }
        : item
    ))
  }

  const currencyTransactions = transactions.filter(
    (item) => (item.currency ?? 'TRY') === currency
  )

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <AppLayout
              currency={currency}
              setCurrency={setCurrency}
            />
          }
        >
          <Route
            index
            element={
              <Dashboard
                transactions={currencyTransactions}
                subscriptions={currencySubscriptions}
                budgets={currencyBudgets}
                currency={currency}
              />
            }
          />

          <Route
            path="transactions"
            element={
              <Transactions
                key={currency}
                transactions={currencyTransactions}
                setTransactions={setTransactions}
                currency={currency}
              />
            }
          />

          <Route
            path="subscriptions"
            element={
              <Subscriptions
                key={currency}
                subscriptions={currencySubscriptions}
                setSubscriptions={setSubscriptions}
                currency={currency}
                onRecordPayment={recordSubscriptionPayment}
              />
            }
          />

          <Route
            path="budgets"
            element={
              <Budgets
                key={currency}
                budgets={currencyBudgets}
                setBudgets={setBudgets}
                transactions={currencyTransactions}
                currency={currency}
              />
            }
          />

          <Route
            path="analytics"
            element={
              <Suspense fallback={<p role="status" className="py-8 text-slate-400">Loading analytics…</p>}>
                <Analytics
                  key={currency}
                  transactions={currencyTransactions}
                  currency={currency}
                />
              </Suspense>
            }
          />

          <Route
            path="settings"
            element={<FeaturePage title="Settings" />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App