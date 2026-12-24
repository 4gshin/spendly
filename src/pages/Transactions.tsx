import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, X } from 'lucide-react'
import type { Transaction } from '../interfaces/Transaction'
import type { Currency } from '../interfaces/Currency'
import TransactionForm from '../components/TransactionForm'
import { formatDate, formatMoney } from '../utils/formatters'
import { formatMonth } from '../utils/finance'

interface Props {
  transactions: Transaction[]
  setTransactions: Dispatch<SetStateAction<Transaction[]>>
  currency: Currency
}

export default function Transactions({ transactions, setTransactions, currency }: Props) {
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<Transaction | undefined>()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [month, setMonth] = useState('all')
  const [feedback, setFeedback] = useState('')
  const showForm = params.get('new') === '1' || editing !== undefined
  const months = [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort().reverse()
  const activeMonth = month === 'all' || months.includes(month) ? month : 'all'
  const hasFilters = search.trim() !== '' || filter !== 'all' || activeMonth !== 'all'

  function clearFilters() {
    setSearch('')
    setFilter('all')
    setMonth('all')
  }

  function changeNewParam(open: boolean) {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if (open) next.set('new', '1')
      else next.delete('new')
      return next
    }, { replace: true })
  }

  function openForm() {
    setEditing(undefined)
    setFeedback('')
    changeNewParam(true)
  }

  function closeForm() {
    setEditing(undefined)
    if (params.has('new')) changeNewParam(false)
  }

  function saveTransaction(data: Omit<Transaction, 'id'>) {
    if (editing) {
      setTransactions((previous) => previous.map((item) =>
        item.id === editing.id ? { ...data, id: item.id, currency } : item
      ))
    } else {
      const newTransaction: Transaction = { ...data, id: crypto.randomUUID(), currency }
      setTransactions((previous) => [newTransaction, ...previous])
    }
    setFeedback(editing ? 'Transaction updated.' : 'Transaction added.')
    clearFilters()
    closeForm()
  }

  function deleteTransaction(id: string) {
    if (!window.confirm('Delete this transaction?')) return
    setTransactions((previous) => previous.filter((item) => item.id !== id))
    if (editing?.id === id) closeForm()
    setFeedback('Transaction deleted.')
  }

  const filteredTransactions = transactions
    .filter((item) => {
      const matchesSearch = [item.title, item.category, item.paymentMethod, item.note ?? '']
        .join(' ').toLowerCase().includes(search.trim().toLowerCase())
      const matchesFilter = filter === 'all' || item.type === filter
      const matchesMonth = activeMonth === 'all' || item.date.startsWith(activeMonth + '-')
      return matchesSearch && matchesFilter && matchesMonth
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  const filterClass = 'min-w-0 rounded-xl border border-app-foreground/10 bg-app-bg px-3 py-3 text-sm'

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Transactions</h2>
          <p className="mt-2 text-app-muted">Manage your income and expenses.</p>
        </div>
        <button onClick={openForm}
          className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#0b0f14] transition-colors hover:bg-emerald-300">
          <Plus size={20} /> Add Transaction
        </button>
      </header>

      {showForm && (
        <TransactionForm key={editing?.id ?? 'new'} transaction={editing} currency={currency}
          onSave={saveTransaction} onCancel={closeForm} />
      )}

      {feedback && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-app-success">
          {feedback}
          <button onClick={() => setFeedback('')} aria-label="Dismiss notification" className="rounded-lg p-1.5 hover:bg-app-foreground/10"><X size={16} /></button>
        </div>
      )}

      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-4 sm:p-5">
        <div className="grid gap-3 sm:flex sm:flex-wrap">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-app-foreground/10 bg-app-bg px-3 sm:min-w-48">
            <Search size={19} className="shrink-0 text-app-muted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions..."
              aria-label="Search transactions" className="min-w-0 w-full bg-transparent py-3 text-sm outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter transactions" className={filterClass}>
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select value={activeMonth} onChange={(e) => setMonth(e.target.value)}
              aria-label="Filter by month" className={filterClass}>
              <option value="all">All months</option>
              {months.map((value) => <option key={value} value={value}>{formatMonth(value, true)}</option>)}
            </select>
          </div>
        </div>

        <div className="my-4 flex flex-wrap items-center justify-between gap-2 text-xs text-app-muted">
          <span aria-live="polite">{filteredTransactions.length} of {transactions.length} transactions · {currency}</span>
          {hasFilters && <button onClick={clearFilters} className="font-medium text-app-success hover:underline">Clear filters</button>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left max-md:block md:min-w-[600px]" aria-label="Transaction history">
            <thead className="border-b border-app-foreground/10 text-xs text-app-muted max-md:sr-only">
              <tr>
                <th scope="col" className="pb-3 pr-3 font-medium">Transaction</th>
                <th scope="col" className="pb-3 pr-3 font-medium">Category</th>
                <th scope="col" className="pb-3 pr-3 font-medium">Date</th>
                <th scope="col" className="pb-3 pr-3 font-medium">Amount ({currency})</th>
                <th scope="col" className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-app-foreground/5 max-md:block">
              {filteredTransactions.map((item) => (
                <tr key={item.id} className="max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:items-center max-md:gap-x-2 max-md:gap-y-2 max-md:py-3 md:hover:bg-app-foreground/[0.025]">
                  <td className="min-w-0 max-md:col-start-1 max-md:row-start-1 md:py-4 md:pr-3">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <div className={'shrink-0 rounded-xl p-2.5 ' + (item.type === 'income' ? 'bg-emerald-400/10 text-app-success' : 'bg-rose-400/10 text-app-danger')}>
                        {item.type === 'income' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">{item.title}</p>
                        <p className="mt-1 text-xs text-app-muted">{item.paymentMethod}</p>
                        {item.note && <details className="mt-1 text-xs text-app-muted"><summary className="cursor-pointer text-app-success">Note</summary><p className="mt-1 break-words whitespace-pre-wrap">{item.note}</p></details>}
                      </div>
                    </div>
                  </td>
                  <td className="min-w-0 break-words text-xs text-app-muted max-md:col-start-1 max-md:row-start-2 md:pr-3 md:text-sm">{item.category}</td>
                  <td className="text-xs text-app-muted max-md:col-start-1 max-md:row-start-3 md:pr-3 md:text-sm"><time dateTime={item.date}>{formatDate(item.date)}</time></td>
                  <td className={'max-w-40 break-all text-sm font-semibold tabular-nums max-md:col-start-2 max-md:row-start-1 max-md:text-right md:pr-3 ' + (item.type === 'income' ? 'text-app-success' : 'text-app-danger')}>
                    {item.type === 'income' ? '+' : '-'}{formatMoney(item.amount, currency)}
                  </td>
                  <td className="max-md:col-start-2 max-md:row-span-2 max-md:row-start-2 max-md:justify-self-end">
                    <div className="flex gap-1">
                      <button onClick={() => {
                        if (params.has('new')) changeNewParam(false)
                        setEditing(item)
                        setFeedback('')
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }} aria-label={`Edit ${item.title}`}
                        className="rounded-lg p-2.5 text-app-muted hover:bg-app-foreground/10 hover:text-app-foreground"><Pencil size={17} /></button>
                      <button onClick={() => deleteTransaction(item.id)} aria-label={`Delete ${item.title}`}
                        className="rounded-lg p-2.5 text-app-muted hover:bg-rose-400/10 hover:text-app-danger"><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="py-10 text-center text-app-muted">
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-app-foreground/5"><ArrowLeftRight size={24} /></div>
            <p className="text-sm font-medium">{hasFilters ? 'No matching transactions.' : `No ${currency} transactions found.`}</p>
            <button onClick={hasFilters ? clearFilters : openForm} className="mt-3 text-sm font-medium text-app-success hover:underline">
              {hasFilters ? 'Clear all filters' : 'Add your first transaction'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
