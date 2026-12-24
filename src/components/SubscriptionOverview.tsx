import { CalendarDays, ChevronRight, Repeat } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Currency } from '../interfaces/Currency'
import type { Subscription } from '../interfaces/Subscription'
import { formatMoney } from '../utils/formatters'
import { daysUntil, formatBillingDate, getSubscriptionSummary } from '../utils/subscriptions'

interface Props {
  subscriptions: Subscription[]
  currency: Currency
}

export default function SubscriptionOverview({ subscriptions, currency }: Props) {
  const { activeCount, monthly, yearly } = getSubscriptionSummary(subscriptions)
  const upcoming = subscriptions
    .filter((item) => item.status === 'active')
    .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate))
    .slice(0, 3)

  return (
    <section className="grid gap-5 lg:grid-cols-2" aria-label="Subscription overview">
      <article className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-[#152820] to-[#151b24] p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Recurring costs</h3>
          <div className="rounded-xl bg-emerald-400/10 p-2.5 text-emerald-400">
            <Repeat size={20} />
          </div>
        </div>
        <p className="mt-5 text-3xl font-semibold tracking-tight">{formatMoney(monthly, currency)}
          <span className="ml-1 text-sm font-normal text-slate-400">/ month</span>
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
          <div>
            <p className="text-xs text-slate-400">Annual estimate</p>
            <p className="mt-1 font-medium">{formatMoney(yearly, currency)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active subscriptions</p>
            <p className="mt-1 font-medium">{activeCount}</p>
          </div>
        </div>
      </article>

      <article className="rounded-2xl border border-white/10 bg-[#151b24] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Upcoming renewals</h3>
          <Link to="/subscriptions" className="flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300">
            View all <ChevronRight size={15} />
          </Link>
        </div>
        {upcoming.length > 0 ? (
          <div className="mt-4 divide-y divide-white/5">
            {upcoming.map((item) => {
              const days = daysUntil(item.nextBillingDate)
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="rounded-lg bg-white/5 p-2 text-slate-400"><CalendarDays size={17} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium" title={item.name}>{item.name}</p>
                      <p className={'mt-1 text-xs ' + (days < 0 ? 'text-red-400' : days <= 7 ? 'text-amber-300' : 'text-slate-400')}>
                        {formatBillingDate(item.nextBillingDate)}{days < 0 ? ' · Overdue' : days === 0 ? ' · Today' : ''}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">{formatMoney(item.amount, currency)}</p>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid min-h-36 place-content-center text-center text-sm text-slate-400">
            <CalendarDays size={25} className="mx-auto mb-2" />
            No active renewals
          </div>
        )}
      </article>
    </section>
  )
}
