import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Currency } from '../interfaces/Currency'
import type { BillingCycle, Subscription, SubscriptionDraft } from '../interfaces/Subscription'
import { getToday } from '../utils/formatters'

const categories = [
  'Entertainment',
  'Productivity',
  'Education',
  'Cloud & Hosting',
  'Health & Fitness',
  'Other',
]
const field = 'w-full rounded-xl border border-app-foreground/10 bg-app-bg px-4 py-3 text-sm outline-none focus:border-emerald-400'

interface Props {
  currency: Currency
  subscription?: Subscription
  onSave: (data: SubscriptionDraft) => void
  onCancel: () => void
}

export default function SubscriptionForm({ currency, subscription, onSave, onCancel }: Props) {
  const [name, setName] = useState(subscription?.name ?? '')
  const [amount, setAmount] = useState(subscription?.amount.toString() ?? '')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(subscription?.billingCycle ?? 'monthly')
  const [nextBillingDate, setNextBillingDate] = useState(subscription?.nextBillingDate ?? getToday())
  const [category, setCategory] = useState(subscription?.category ?? categories[0])
  const [paymentMethod, setPaymentMethod] = useState(subscription?.paymentMethod ?? 'Card')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numericAmount = Number(amount)

    if (!name.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0 || !nextBillingDate) return

    onSave({
      name: name.trim(),
      amount: numericAmount,
      billingCycle,
      nextBillingDate,
      billingDay: subscription?.nextBillingDate === nextBillingDate
        ? subscription.billingDay
        : Number(nextBillingDate.slice(-2)),
      category,
      paymentMethod,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-emerald-400/20 bg-app-panel p-5 md:p-6">
      <div>
        <h3 className="text-xl font-semibold">{subscription ? 'Edit subscription' : 'New subscription'}</h3>
        <p className="mt-1 text-sm text-app-muted">Enter the price of one billing period.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-2 text-sm text-app-muted">
          <span>Service name</span>
          <input required maxLength={70} className={field + ' text-app-foreground'} value={name}
            onChange={(event) => setName(event.target.value)} placeholder="e.g. Spotify" />
        </label>

        <label className="space-y-2 text-sm text-app-muted">
          <span>Price ({currency})</span>
          <input required type="number" min="0.01" step="0.01" className={field + ' text-app-foreground'}
            value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
        </label>

        <label className="space-y-2 text-sm text-app-muted">
          <span>Billing cycle</span>
          <select className={field + ' text-app-foreground'} value={billingCycle}
            onChange={(event) => setBillingCycle(event.target.value as BillingCycle)}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </label>

        <label className="space-y-2 text-sm text-app-muted">
          <span>Next billing date</span>
          <input required type="date" min="1900-01-01" max="9999-12-31" className={field + ' text-app-foreground'}
            value={nextBillingDate} onChange={(event) => setNextBillingDate(event.target.value)} />
        </label>

        <label className="space-y-2 text-sm text-app-muted">
          <span>Category</span>
          <select className={field + ' text-app-foreground'} value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>

        <label className="space-y-2 text-sm text-app-muted">
          <span>Payment method</span>
          <select className={field + ' text-app-foreground'} value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
            <option>Card</option>
            <option>Cash</option>
            <option>Bank Transfer</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-xl bg-app-foreground/5 px-5 py-3 text-sm hover:bg-app-foreground/10">Cancel</button>
        <button type="submit" className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#0b0f14] hover:bg-emerald-300">
          {subscription ? 'Save changes' : 'Add subscription'}
        </button>
      </div>
    </form>
  )
}
