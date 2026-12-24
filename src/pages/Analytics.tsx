import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, ChartColumn, PieChart as PieIcon, Wallet } from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { Currency } from '../interfaces/Currency'
import type { Transaction } from '../interfaces/Transaction'
import { formatMoney } from '../utils/formatters'
import { currentMonth, formatMonth, getFinancialTotals, transactionsForMonth } from '../utils/finance'
import { getExpenseBreakdown, getMonthlyTrend } from '../utils/analytics'
import MonthSelector from '../components/MonthSelector'

interface Props {
  transactions: Transaction[]
  currency: Currency
}

const categoryColors: Record<string, string> = {
  'Food & Drinks': '#34d399',
  Transport: '#60a5fa',
  Shopping: '#a78bfa',
  Education: '#fbbf24',
  Entertainment: '#f472b6',
  Subscriptions: '#22d3ee',
  Bills: '#fb923c',
  Health: '#f87171',
  Other: '#94a3b8',
}

const tooltipStyle = {
  backgroundColor: 'var(--app-panel)',
  border: '1px solid var(--app-chart-grid)',
  borderRadius: '12px',
  color: 'var(--app-foreground)',
  fontSize: '13px',
}
const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 })

function EmptyChart({ message, type }: { message: string; type: 'trend' | 'spending' }) {
  const Icon = type === 'trend' ? ChartColumn : PieIcon
  return (
    <div className="grid min-h-64 place-content-center text-center text-sm text-app-muted">
      <Icon size={30} className="mx-auto mb-3 text-app-subtle" />
      {message}
    </div>
  )
}

export default function Analytics({ transactions, currency }: Props) {
  const [month, setMonth] = useState(currentMonth)
  const selected = transactionsForMonth(transactions, month)
  const { income, expenses, balance } = getFinancialTotals(selected)
  const trend = getMonthlyTrend(transactions, month)
  const breakdown = getExpenseBreakdown(selected)
  const hasTrend = trend.some((item) => item.income > 0 || item.expenses > 0)
  const summary = [
    { label: 'Monthly income', value: income, color: 'text-app-success', icon: ArrowDownLeft },
    { label: 'Monthly expenses', value: expenses, color: 'text-app-danger', icon: ArrowUpRight },
    { label: 'Net cash flow', value: balance, color: balance < 0 ? 'text-app-danger' : 'text-app-foreground', icon: Wallet },
  ]

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>
          <p className="mt-2 text-app-muted">Understand spending patterns and cash flow.</p>
        </div>
        <MonthSelector month={month} onChange={setMonth} />
      </header>

      <section className="grid gap-3 md:grid-cols-3" aria-label="Monthly financial totals">
        {summary.map(({ label, value, color, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-app-muted">{label}</p>
              <Icon size={20} className={color} />
            </div>
            <p className={'mt-5 text-2xl font-semibold tracking-tight ' + color}>{formatMoney(value, currency)}</p>
          </article>
        ))}
      </section>

      <section className="min-w-0 rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Cash flow trend</h3>
            <p className="mt-1 text-sm text-app-muted">Six months ending {formatMonth(month)} · {currency}</p>
          </div>
          <div className="flex gap-4 text-xs text-app-soft">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-sm bg-emerald-400" />Income</span>
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-sm bg-rose-400" />Expenses</span>
          </div>
        </div>
        {hasTrend ? (
          <div className="mt-7 h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 10, right: 4, bottom: 0, left: 0 }} barGap={4}>
                <CartesianGrid vertical={false} stroke="var(--app-chart-grid)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--app-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis tick={{ fill: 'var(--app-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => compact.format(Number(value))} width={42} />
                <Tooltip cursor={{ fill: 'var(--app-chart-hover)' }} contentStyle={tooltipStyle} labelStyle={{ color: 'var(--app-foreground)' }} itemStyle={{ color: 'var(--app-soft)' }}
                  formatter={(value) => formatMoney(Number(value), currency)} />
                <Bar dataKey="income" name="Income" fill="#34d399" radius={[5, 5, 0, 0]} maxBarSize={34} isAnimationActive={false} />
                <Bar dataKey="expenses" name="Expenses" fill="#fb7185" radius={[5, 5, 0, 0]} maxBarSize={34} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyChart type="trend" message="No transactions in this six-month period." />}
        {hasTrend && (
          <details className="mt-5 border-t border-app-foreground/10 pt-4 text-sm">
            <summary className="cursor-pointer text-app-muted hover:text-app-foreground">View monthly figures</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[300px] text-left">
                <thead className="text-xs text-app-muted"><tr><th className="py-2">Month</th><th className="py-2 text-right">Income</th><th className="py-2 text-right">Expenses</th></tr></thead>
                <tbody className="divide-y divide-app-foreground/5">
                  {trend.map((item) => <tr key={item.month}><td className="py-2">{item.label}</td><td className="py-2 text-right text-app-success">{formatMoney(item.income, currency)}</td><td className="py-2 text-right text-app-danger">{formatMoney(item.expenses, currency)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </section>

      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Spending by category</h3>
        <p className="mt-1 text-sm text-app-muted">{formatMonth(month)} · {selected.filter((item) => item.type === 'expense').length} expenses</p>

        {breakdown.length > 0 ? (
          <div className="mt-5 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
            <div className="relative h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={breakdown} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius="61%" outerRadius="93%" paddingAngle={2} stroke="var(--app-panel)" strokeWidth={2} isAnimationActive={false}>
                    {breakdown.map((item) => <Cell key={item.category} fill={categoryColors[item.category] ?? '#94a3b8'} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--app-soft)' }} formatter={(value) => formatMoney(Number(value), currency)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                <p className="text-xs text-app-muted">Total spent</p>
                <p className="mt-1 text-lg font-semibold sm:text-xl">{formatMoney(expenses, currency)}</p>
              </div>
            </div>
            <div className="space-y-4">
              {breakdown.map((item) => {
                const share = expenses > 0 ? item.amount / expenses * 100 : 0
                const color = categoryColors[item.category] ?? '#94a3b8'
                return (
                  <div key={item.category}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                      <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />{item.category}</span>
                      <span className="flex gap-3 text-xs"><span className="font-medium text-app-foreground">{formatMoney(item.amount, currency)}</span><span className="text-app-muted">{share.toFixed(1)}%</span></span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-app-foreground/8">
                      <div className="h-full rounded-full" style={{ width: share + '%', backgroundColor: color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : <EmptyChart type="spending" message="No recorded expenses in this month." />}
      </section>
    </div>
  )
}
