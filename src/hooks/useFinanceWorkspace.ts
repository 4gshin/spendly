import type { Dispatch, SetStateAction } from 'react'
import type { Budget } from '../interfaces/Budget'
import type { DemoWorkspace } from '../interfaces/DemoWorkspace'
import type { Subscription } from '../interfaces/Subscription'
import type { Transaction } from '../interfaces/Transaction'
import { createDemoWorkspace } from '../utils/demo'
import { useLocalStorage } from './useLocalStorage'

function resolveUpdate<T>(action: SetStateAction<T>, previous: T): T {
  return typeof action === 'function' ? (action as (value: T) => T)(previous) : action
}

export function useFinanceWorkspace() {
  const [personalTransactions, setPersonalTransactions] = useLocalStorage<Transaction[]>('spendly-transactions', [])
  const [personalSubscriptions, setPersonalSubscriptions] = useLocalStorage<Subscription[]>('spendly-subscriptions', [])
  const [personalBudgets, setPersonalBudgets] = useLocalStorage<Budget[]>('spendly-budgets', [])
  const [demo, setDemo] = useLocalStorage<DemoWorkspace | null>('spendly-demo-workspace', null)

  const isDemo = demo !== null

  const setTransactions: Dispatch<SetStateAction<Transaction[]>> = (action) => {
    if (!isDemo) setPersonalTransactions(action)
    else setDemo((previous) => previous ? { ...previous, transactions: resolveUpdate(action, previous.transactions) } : previous)
  }
  const setSubscriptions: Dispatch<SetStateAction<Subscription[]>> = (action) => {
    if (!isDemo) setPersonalSubscriptions(action)
    else setDemo((previous) => previous ? { ...previous, subscriptions: resolveUpdate(action, previous.subscriptions) } : previous)
  }
  const setBudgets: Dispatch<SetStateAction<Budget[]>> = (action) => {
    if (!isDemo) setPersonalBudgets(action)
    else setDemo((previous) => previous ? { ...previous, budgets: resolveUpdate(action, previous.budgets) } : previous)
  }

  return {
    transactions: demo?.transactions ?? personalTransactions,
    subscriptions: demo?.subscriptions ?? personalSubscriptions,
    budgets: demo?.budgets ?? personalBudgets,
    setTransactions,
    setSubscriptions,
    setBudgets,
    isDemo,
    startDemo: () => setDemo(createDemoWorkspace()),
    exitDemo: () => setDemo(null),
  }
}
