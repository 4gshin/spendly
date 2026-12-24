import { lazy, Suspense, useEffect } from 'react'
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
import Settings from './pages/Settings'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useFinanceWorkspace } from './hooks/useFinanceWorkspace'
import type { Transaction } from './interfaces/Transaction'
import type { Currency } from './interfaces/Currency'
import type { Subscription } from './interfaces/Subscription'
import type { Theme } from './interfaces/Theme'
import { getToday } from './utils/formatters'
import { advanceBillingDate } from './utils/subscriptions'

const Analytics = lazy(() => import('./pages/Analytics'))

function App() {
  const [theme, setTheme] = useLocalStorage<Theme>('spendly-theme', 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark'
  }, [theme])

  const [currency, setCurrency] =
    useLocalStorage<Currency>('spendly-currency', 'TRY')

  const {
    transactions, subscriptions, budgets,
    setTransactions, setSubscriptions, setBudgets,
    isDemo, startDemo, exitDemo,
  } = useFinanceWorkspace()

  const workspaceKey = currency + (isDemo ? '-demo' : '-personal')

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
              theme={theme}
              setTheme={setTheme}
              isDemo={isDemo}
              onStartDemo={startDemo}
              onExitDemo={exitDemo}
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
                key={workspaceKey}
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
                key={workspaceKey}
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
                key={workspaceKey}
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
              <Suspense fallback={<p role="status" className="py-8 text-app-muted">Loading analytics…</p>}>
                <Analytics
                  key={workspaceKey}
                  transactions={currencyTransactions}
                  currency={currency}
                />
              </Suspense>
            }
          />

          <Route
            path="settings"
            element={
              <Settings
                key={workspaceKey}
                theme={theme}
                setTheme={setTheme}
                currency={currency}
                transactions={transactions}
                isDemo={isDemo}
                onStartDemo={startDemo}
                onExitDemo={exitDemo}
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App