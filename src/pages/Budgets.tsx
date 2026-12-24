import { useState } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import { CircleGauge, Pencil, Plus, Target, Trash2, Wallet } from 'lucide-react'
import type { Budget } from '../interfaces/Budget'
import type { Currency } from '../interfaces/Currency'
import type { Transaction } from '../interfaces/Transaction'
import { expenseCategories } from '../constants/categories'
import { formatMoney } from '../utils/formatters'
import { currentMonth, formatMonth } from '../utils/finance'
import { getBudgetProgress, getBudgetTotals } from '../utils/budgets'
import MonthSelector from '../components/MonthSelector'
import BudgetMeter from '../components/BudgetMeter'

interface Props {
  budgets: Budget[]
  setBudgets: Dispatch<SetStateAction<Budget[]>>
  transactions: Transaction[]
  currency: Currency
}

const statusLabels = {
  over: 'Over budget',
  limit: 'Limit reached',
  near: 'Near limit',
  healthy: 'On track',
}
const statusColors = {
  over: 'bg-red-400/10 text-red-300',
  limit: 'bg-amber-400/10 text-amber-300',
  near: 'bg-amber-400/10 text-amber-300',
  healthy: 'bg-emerald-400/10 text-emerald-300',
}
const field = 'w-full rounded-xl border border-white/10 bg-[#0b0f14] px-4 py-3 text-white outline-none focus:border-emerald-400'

export default function Budgets({ budgets, setBudgets, transactions, currency }: Props) {
  const [month, setMonth] = useState(currentMonth)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Budget | undefined>()
  const [category, setCategory] = useState(expenseCategories[0])
  const [limit, setLimit] = useState('')
  const [error, setError] = useState('')
  const progress = getBudgetProgress(budgets, transactions, month)
  const { limit: planned, spent, remaining, overCount } = getBudgetTotals(progress)
  const available = expenseCategories.filter((item) => !progress.some((budget) => budget.category === item && budget.id !== editing?.id))

  function closeForm() {
    setShowForm(false)
    setEditing(undefined)
    setError('')
  }

  function openForm(budget?: Budget) {
    setEditing(budget)
    setCategory(budget?.category ?? expenseCategories.find((item) => !progress.some((entry) => entry.category === item)) ?? expenseCategories[0])
    setLimit(budget?.limit.toString() ?? '')
    setError('')
    setShowForm(true)
  }

  function saveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const amount = Number(limit)
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a positive budget limit.')
      return
    }
    if (!available.includes(category)) {
      setError('A budget for this category already exists this month.')
      return
    }
    if (editing) {
      setBudgets((previous) => previous.map((item) => item.id === editing.id ? { ...item, category, limit: amount } : item))
    } else {
      const budget: Budget = { id: crypto.randomUUID(), category, limit: amount, month, currency }
      setBudgets((previous) => [budget, ...previous])
    }
    closeForm()
  }

  function changeMonth(value: string) {
    closeForm()
    setMonth(value)
  }

  function removeBudget(budget: Budget) {
    if (!window.confirm('Delete the ' + budget.category + ' budget? Your transactions will be kept.')) return
    setBudgets((previous) => previous.filter((item) => item.id !== budget.id))
    if (editing?.id === budget.id) closeForm()
  }

  const summaries = [
    { name: 'Planned budget', amount: planned, color: 'text-white', icon: Target },
    { name: 'Spent in budgeted categories', amount: spent, color: 'text-white', icon: Wallet },
    { name: 'Budget remaining', amount: remaining, color: remaining < 0 ? 'text-red-400' : 'text-emerald-400', icon: CircleGauge },
  ]

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Budgets</h2>
          <p className="mt-2 text-slate-400">Set monthly spending limits for each category.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <MonthSelector month={month} onChange={changeMonth} />
          <button disabled={progress.length >= expenseCategories.length} onClick={() => openForm()}
            className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0b0f14] hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40">
            <Plus size={19} /> Add budget
          </button>
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-3" aria-label="Budget summary">
        {summaries.map(({ name, amount, color, icon: Icon }) => (
          <article key={name} className="rounded-2xl border border-white/10 bg-[#151b24] p-5">
            <div className="flex items-center justify-between gap-3 text-sm text-slate-400">
              <p>{name}</p><Icon size={20} className="shrink-0 text-emerald-400" />
            </div>
            <p className={'mt-5 text-2xl font-semibold tracking-tight ' + color}>{formatMoney(amount, currency)}</p>
          </article>
        ))}
      </section>

      {showForm && (
        <form onSubmit={saveBudget} className="space-y-5 rounded-2xl border border-emerald-400/20 bg-[#151b24] p-5 md:p-6">
          <h3 className="text-xl font-semibold">{editing ? 'Edit budget' : 'New budget'} <span className="text-sm font-normal text-slate-400">· {formatMonth(month)}</span></h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-slate-400">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className={field}>
                {available.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-sm text-slate-400">
              <span>Monthly limit ({currency})</span>
              <input required type="number" min="0.01" step="0.01" placeholder="0.00" value={limit}
                onChange={(event) => setLimit(event.target.value)} className={field} />
            </label>
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={closeForm} className="rounded-xl bg-white/5 px-5 py-3 text-sm hover:bg-white/10">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0b0f14] hover:bg-emerald-300">{editing ? 'Save changes' : 'Create budget'}</button>
          </div>
        </form>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">{formatMonth(month)} budgets <span className="ml-2 text-sm font-normal text-slate-400">({progress.length})</span></h3>
          {overCount > 0 && <span className="rounded-full bg-red-400/10 px-3 py-1.5 text-xs font-medium text-red-300">{overCount} over budget</span>}
        </div>
        {progress.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {[...progress].sort((a, b) => b.percentage - a.percentage).map((item) => (
              <article key={item.id} className="rounded-2xl border border-white/10 bg-[#151b24] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300"><Target size={20} /></div>
                    <h4 className="font-semibold">{item.category}</h4>
                  </div>
                  <span className={'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ' + statusColors[item.status]}>{statusLabels[item.status]}</span>
                </div>
                <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xl font-semibold">{formatMoney(item.spent, currency)} <span className="text-sm font-normal text-slate-400">/ {formatMoney(item.limit, currency)}</span></p>
                  <p className="text-sm font-medium text-slate-300">{Math.round(item.percentage)}%</p>
                </div>
                <div className="mt-3"><BudgetMeter label={item.category + ' budget'} percentage={item.percentage} /></div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className={'text-sm ' + (item.remaining < 0 ? 'text-red-400' : 'text-slate-400')}>
                    {formatMoney(Math.abs(item.remaining), currency)} {item.remaining < 0 ? 'over limit' : 'remaining'}
                  </p>
                  <div className="flex gap-1">
                    <button aria-label={'Edit ' + item.category + ' budget'} onClick={() => { openForm(item); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><Pencil size={17} /></button>
                    <button aria-label={'Delete ' + item.category + ' budget'} onClick={() => removeBudget(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-400/10 hover:text-red-400"><Trash2 size={17} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#151b24] px-6 py-14 text-center">
            <Target size={32} className="mx-auto mb-4 text-emerald-400" />
            <h4 className="font-semibold">No budgets for {formatMonth(month)}</h4>
            <p className="mt-2 text-sm text-slate-400">Create a category limit to track expenses against your plan.</p>
          </div>
        )}
      </section>
    </div>
  )
}
