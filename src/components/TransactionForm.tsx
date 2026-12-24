import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import { getToday } from '../utils/formatters'

type TransactionData = Omit<Transaction, 'id'>

interface Props {
  transaction?: Transaction
  currency: Currency
  onSave: (data: TransactionData) => void
  onCancel: () => void
}

const categories = {
  expense: [
    'Food & Drinks',
    'Transport',
    'Shopping',
    'Education',
    'Entertainment',
    'Subscriptions',
    'Bills',
    'Health',
    'Other',
  ],
  income: [
    'Salary',
    'Freelance',
    'Allowance',
    'Gift',
    'Other',
  ],
}

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-[#0b0f14] px-4 py-3 outline-none focus:border-emerald-400'

export default function TransactionForm({
  transaction,
  currency,
  onSave,
  onCancel,
}: Props) {
  const [type, setType] = useState<Transaction['type']>(
    transaction?.type ?? 'expense'
  )

  const [title, setTitle] = useState(transaction?.title ?? '')
  const [amount, setAmount] = useState(transaction?.amount.toString() ?? '')
  const [category, setCategory] = useState(
    transaction?.category ?? categories.expense[0]
  )
  const [date, setDate] = useState(transaction?.date ?? getToday())
  const [paymentMethod, setPaymentMethod] = useState(
    transaction?.paymentMethod ?? 'Card'
  )
  const [note, setNote] = useState(transaction?.note ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !date
    ) return

    onSave({
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date,
      paymentMethod,
      currency,
      note: note.trim(),
    })
  }

  function changeType(value: Transaction['type']) {
    if (type === value) return

    setType(value)
    setCategory(categories[value][0])
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-white/10 bg-[#151b24] p-6"
    >
      <h3 className="text-xl font-semibold">
        {transaction ? 'Edit Transaction' : 'New Transaction'}
      </h3>

      <div className="flex gap-3">
        {(['expense', 'income'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeType(item)}
            aria-pressed={type === item}
            className={`flex-1 rounded-xl py-3 capitalize ${
              type === item
                ? item === 'income'
                  ? 'bg-emerald-400/15 text-emerald-400'
                  : 'bg-red-400/15 text-red-400'
                : 'bg-white/5 text-slate-400'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm text-slate-400">Title</span>
          <input
            className={fieldClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Grocery shopping"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-400">
            Amount ({currency})
          </span>
          <input
            className={fieldClass}
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-400">Category</span>
          <select
            className={fieldClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories[type].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-400">Date</span>
          <input
            className={fieldClass}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-slate-400">
            Payment Method
          </span>
          <select
            className={fieldClass}
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option>Card</option>
            <option>Cash</option>
            <option>Bank Transfer</option>
          </select>
        </label>
      </div>

      <label className="block space-y-2">
        <span className="text-sm text-slate-400">
          Note (optional)
        </span>
        <textarea
          className={fieldClass}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Additional details..."
          rows={3}
        />
      </label>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl bg-white/5 px-5 py-3"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#0b0f14]"
        >
          {transaction ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  )
}