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
    <section className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-1" aria-label="Subscription overview">
      <article className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-app-glow to-app-panel p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Recurring costs</h3>
          <div className="rounded-xl bg-emerald-400/10 p-2.5 text-app-success">
            <Repeat size={20} />
          </div>
        </div>
        <p className="mt-5 break-all text-3xl font-semibold tracking-tight tabular-nums">{formatMoney(monthly, currency)}
          <span className="ml-1 text-sm font-normal text-app-muted">/ month</span>
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-app-foreground/10 pt-4">
          <div>
            <p className="text-xs text-app-muted">Annual estimate</p>
            <p className="mt-1 break-all font-medium tabular-nums">{formatMoney(yearly, currency)}</p>
          </div>
          <div>
            <p className="text-xs text-app-muted">Active subscriptions</p>
            <p className="mt-1 break-all font-medium tabular-nums">{activeCount}</p>
          </div>
        </div>
      </article>

      <article className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Upcoming renewals</h3>
          <Link to="/subscriptions" className="flex items-center gap-1 text-xs font-medium text-app-success hover:text-app-success">
            View all <ChevronRight size={15} />
          </Link>
        </div>
        {upcoming.length > 0 ? (
          <div className="mt-4 divide-y divide-app-foreground/5">
            {upcoming.map((item) => {
              const days = daysUntil(item.nextBillingDate)
              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="rounded-lg bg-app-foreground/5 p-2 text-app-muted"><CalendarDays size={17} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium" title={item.name}>{item.name}</p>
                      <p className={'mt-1 text-xs ' + (days < 0 ? 'text-app-danger' : days <= 7 ? 'text-app-warning' : 'text-app-muted')}>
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
          <div className="grid min-h-36 place-content-center text-center text-sm text-app-muted">
            <CalendarDays size={25} className="mx-auto mb-2" />
            No active renewals
          </div>
        )}
      </article>
    </section>
  )
}
