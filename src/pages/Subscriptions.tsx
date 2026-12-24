import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { CalendarDays, Check, CreditCard, Pencil, Plus, Repeat, Search, Trash2 } from 'lucide-react'
import type { Currency } from '../interfaces/Currency'
import type { Subscription, SubscriptionDraft } from '../interfaces/Subscription'
import SubscriptionForm from '../components/SubscriptionForm'
import { formatMoney } from '../utils/formatters'
import { daysUntil, formatBillingDate, getSubscriptionSummary } from '../utils/subscriptions'

interface Props {
  subscriptions: Subscription[]
  setSubscriptions: Dispatch<SetStateAction<Subscription[]>>
  currency: Currency
  onRecordPayment: (subscription: Subscription) => void
}

function dueLabel(days: number) {
  if (days < 0) return 'Overdue by ' + Math.abs(days) + 'd'
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return 'Due in ' + days + 'd'
}

const categoryColors: Record<string, string> = {
  Entertainment: 'bg-violet-400/15 text-violet-300',
  Productivity: 'bg-sky-400/15 text-sky-300',
  Education: 'bg-amber-400/15 text-amber-300',
  'Cloud & Hosting': 'bg-indigo-400/15 text-indigo-300',
  'Health & Fitness': 'bg-rose-400/15 text-rose-300',
  Other: 'bg-emerald-400/15 text-emerald-300',
}

export default function Subscriptions({ subscriptions, setSubscriptions, currency, onRecordPayment }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Subscription | undefined>()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const { activeCount, monthly, yearly, dueSoon } = getSubscriptionSummary(subscriptions)

  function closeForm() {
    setShowForm(false)
    setEditing(undefined)
  }

  function saveSubscription(data: SubscriptionDraft) {
    if (editing) {
      setSubscriptions((previous) => previous.map((item) =>
        item.id === editing.id ? { ...item, ...data } : item,
      ))
    } else {
      const item: Subscription = { ...data, id: crypto.randomUUID(), currency, status: 'active' }
      setSubscriptions((previous) => [item, ...previous])
    }
    closeForm()
  }

  function toggleStatus(subscription: Subscription) {
    setSubscriptions((previous) => previous.map((item) => item.id === subscription.id
      ? { ...item, status: item.status === 'active' ? 'paused' : 'active' }
      : item,
    ))
  }

  function deleteSubscription(subscription: Subscription) {
    if (!window.confirm('Delete ' + subscription.name + '? Existing payment transactions will be kept.')) return
    setSubscriptions((previous) => previous.filter((item) => item.id !== subscription.id))
    if (editing?.id === subscription.id) closeForm()
  }

  function recordPayment(subscription: Subscription) {
    if (!window.confirm('Record a payment of ' + formatMoney(subscription.amount, currency) + ' for ' + subscription.name +
      ' (billing date ' + formatBillingDate(subscription.nextBillingDate) + ')? This records an expense; no money is moved.')) return
    onRecordPayment(subscription)
    if (editing?.id === subscription.id) closeForm()
  }

  const visible = subscriptions
    .filter((item) => (filter === 'all' || item.status === filter)
      && (item.name + ' ' + item.category).toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (a.status === b.status ? a.nextBillingDate.localeCompare(b.nextBillingDate) : a.status === 'active' ? -1 : 1))

  const stats = [
    { label: 'Monthly estimate', value: formatMoney(monthly, currency), icon: Repeat },
    { label: 'Annual estimate', value: formatMoney(yearly, currency), icon: CreditCard },
    { label: 'Active subscriptions', value: activeCount, icon: Check },
    { label: 'Due in 7 days / overdue', value: dueSoon.length, icon: CalendarDays },
  ]

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Subscriptions</h2>
          <p className="mt-2 text-slate-400">Track recurring costs and upcoming renewals.</p>
        </div>
        <button onClick={() => { setEditing(undefined); setShowForm(true) }}
          className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0b0f14] hover:bg-emerald-300">
          <Plus size={19} /> Add subscription
        </button>
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Subscription summary">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-white/10 bg-[#151b24] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400 sm:text-sm">{label}</p>
              <Icon size={19} className="shrink-0 text-emerald-400" />
            </div>
            <p className="mt-4 break-words text-xl font-semibold tracking-tight sm:text-2xl">{value}</p>
          </article>
        ))}
      </section>

      {showForm && <SubscriptionForm key={editing?.id ?? 'new'} subscription={editing} currency={currency} onSave={saveSubscription} onCancel={closeForm} />}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Your subscriptions <span className="ml-2 text-sm font-normal text-slate-400">({subscriptions.length})</span></h3>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-[#151b24] px-3">
              <Search size={17} className="text-slate-400" />
              <input aria-label="Search subscriptions" placeholder="Search..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-36 bg-transparent py-2.5 text-sm outline-none" />
            </label>
            <select aria-label="Filter subscriptions" value={filter} onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#151b24] px-3 py-2.5 text-sm">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#151b24] px-6 py-14 text-center">
            <Repeat size={32} className="mx-auto mb-4 text-slate-400" />
            <h4 className="font-semibold">{subscriptions.length ? 'No matching subscriptions' : 'No subscriptions yet'}</h4>
            <p className="mt-2 text-sm text-slate-400">{subscriptions.length ? 'Try a different search or filter.' : 'Add your first recurring service to see its renewal date and cost.'}</p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {visible.map((item) => {
              const days = daysUntil(item.nextBillingDate)
              const isActive = item.status === 'active'
              return (
                <article key={item.id} className="rounded-2xl border border-white/10 bg-[#151b24] p-5 transition-colors hover:border-white/20">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div aria-hidden="true" className={'grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xl font-bold ' + (categoryColors[item.category] ?? categoryColors.Other)}>
                        {item.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate text-base font-semibold" title={item.name}>{item.name}</h4>
                        <p className="mt-1 text-xs text-slate-400">{item.category}</p>
                      </div>
                    </div>
                    <span className={'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ' + (isActive ? 'bg-emerald-400/10 text-emerald-300' : 'bg-slate-400/10 text-slate-400')}>
                      {isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
                    <p className="text-2xl font-semibold tracking-tight">{formatMoney(item.amount, currency)}
                      <span className="ml-1 text-xs font-normal text-slate-400">/ {item.billingCycle === 'monthly' ? 'month' : 'year'}</span>
                    </p>
                    {isActive && <span className={'text-xs font-medium ' + (days < 0 ? 'text-red-400' : days <= 7 ? 'text-amber-300' : 'text-slate-400')}>{dueLabel(days)}</span>}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-4 text-sm text-slate-400">
                    <span className="flex items-center gap-2"><CalendarDays size={16} /> {formatBillingDate(item.nextBillingDate)}</span>
                    <span className="flex items-center gap-2"><CreditCard size={16} /> {item.paymentMethod}</span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {isActive && <button onClick={() => recordPayment(item)} className="rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20">Record payment</button>}
                    <button onClick={() => toggleStatus(item)} className="rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10">{isActive ? 'Pause' : 'Resume'}</button>
                    <div className="ml-auto flex gap-1">
                      <button aria-label={'Edit ' + item.name} onClick={() => { setEditing(item); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><Pencil size={17} /></button>
                      <button aria-label={'Delete ' + item.name} onClick={() => deleteSubscription(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-400/10 hover:text-red-400"><Trash2 size={17} /></button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
