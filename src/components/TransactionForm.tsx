import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import { getToday } from '../utils/formatters'
import { expenseCategories, incomeCategories } from '../constants/categories'

type TransactionData = Omit<Transaction, 'id'>

interface Props {
  transaction?: Transaction
  currency: Currency
  onSave: (data: TransactionData) => void
  onCancel: () => void
}

const categories = { expense: expenseCategories, income: incomeCategories }

const fieldClass =
  'w-full rounded-xl border border-app-foreground/10 bg-app-bg px-4 py-3 outline-none focus:border-emerald-400'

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
  const [error, setError] = useState('')
  const [note, setNote] = useState(transaction?.note ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !date
    ) {
      setError('Enter a title, positive amount and valid date.')
      return
    }

    setError('')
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
      className="space-y-5 rounded-2xl border border-app-foreground/10 bg-app-panel p-4 sm:p-6"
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
                  ? 'bg-emerald-400/15 text-app-success'
                  : 'bg-red-400/15 text-app-danger'
                : 'bg-app-foreground/5 text-app-muted'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm text-app-muted">Title</span>
          <input
            className={fieldClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Grocery shopping"
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-app-muted">
            Amount ({currency})
          </span>
          <input
            className={fieldClass}
            inputMode="decimal"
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
          <span className="text-sm text-app-muted">Category</span>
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
          <span className="text-sm text-app-muted">Date</span>
          <input
            className={fieldClass}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm text-app-muted">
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
        <span className="text-sm text-app-muted">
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

      {error && <p role="alert" className="text-sm text-app-danger">{error}</p>}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl bg-app-foreground/5 px-5 py-3"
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