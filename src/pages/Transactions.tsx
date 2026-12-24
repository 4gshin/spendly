import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react'

import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import TransactionForm from '../components/TransactionForm'
import { formatMoney } from '../utils/formatters'

interface Props {
  transactions: Transaction[]
  setTransactions: Dispatch<SetStateAction<Transaction[]>>
  currency: Currency
}

export default function Transactions({
  transactions,
  setTransactions,
  currency,
}: Props) {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Transaction | undefined>()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  function closeForm() {
    setShowForm(false)
    setEditing(undefined)
  }

  function saveTransaction(data: Omit<Transaction, 'id'>) {
    if (editing) {
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === editing.id
            ? { ...data, id: item.id, currency }
            : item
        )
      )
    } else {
      const newTransaction: Transaction = {
        ...data,
        id: crypto.randomUUID(),
        currency,
      }

      setTransactions((previous) => [
        newTransaction,
        ...previous,
      ])
    }

    closeForm()
  }

  function deleteTransaction(id: string) {
    if (!window.confirm('Delete this transaction?')) return

    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    )

    if (editing?.id === id) closeForm()
  }

  const filteredTransactions = transactions
    .filter((item) => {
      const matchesSearch =
        `${item.title} ${item.category}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' || item.type === filter

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Transactions
          </h2>

          <p className="mt-2 text-slate-400">
            Manage your income and expenses.
          </p>
        </div>

        <button
          onClick={() => {
            setEditing(undefined)
            setShowForm(true)
          }}
          className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#0b0f14]"
        >
          <Plus size={20} />
          Add Transaction
        </button>
      </header>

      {showForm && (
        <TransactionForm
          key={editing?.id ?? 'new'}
          transaction={editing}
          currency={currency}
          onSave={saveTransaction}
          onCancel={closeForm}
        />
      )}

      <section className="rounded-2xl border border-white/10 bg-[#151b24] p-5">
        <div className="mb-6 flex flex-wrap gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#0b0f14] px-4">
            <Search size={19} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              aria-label="Search transactions"
              className="w-full bg-transparent py-3 outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter transactions"
            className="rounded-xl border border-white/10 bg-[#0b0f14] px-4 py-3"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="border-b border-white/10 text-sm text-slate-400">
              <tr>
                <th className="pb-4">Transaction</th>
                <th className="pb-4">Category</th>
                <th className="pb-4">Date</th>
                <th className="pb-4">Amount ({currency})</th>
                <th className="pb-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredTransactions.map((item) => (
                <tr key={item.id}>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`rounded-xl p-3 ${
                          item.type === 'income'
                            ? 'bg-emerald-400/10 text-emerald-400'
                            : 'bg-red-400/10 text-red-400'
                        }`}
                      >
                        {item.type === 'income'
                          ? <ArrowDownLeft size={19} />
                          : <ArrowUpRight size={19} />}
                      </div>

                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-xs text-slate-400">
                          {item.paymentMethod}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="text-sm text-slate-400">
                    {item.category}
                  </td>

                  <td className="text-sm text-slate-400">
                    {item.date}
                  </td>

                  <td
                    className={`font-semibold ${
                      item.type === 'income'
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {item.type === 'income' ? '+' : '-'}
                    {formatMoney(item.amount, currency)}
                  </td>

                  <td>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditing(item)
                          setShowForm(true)
                          window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                          })
                        }}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => deleteTransaction(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-400/10 hover:text-red-400"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <p className="py-12 text-center text-slate-400">
            No {currency} transactions found.
          </p>
        )}
      </section>
    </div>
  )
}