import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  PieChart,
  ChartColumn,
  Settings,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
  { name: 'Subscriptions', path: '/subscriptions', icon: CreditCard },
  { name: 'Budgets', path: '/budgets', icon: PieChart },
  { name: 'Analytics', path: '/analytics', icon: ChartColumn },
  { name: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar() {
  return (
    <aside className="border-b border-app-foreground/10 bg-app-sidebar p-5 lg:fixed lg:inset-y-0 lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="mb-5 flex items-center gap-3 lg:mb-10">
        <div className="rounded-xl bg-emerald-400 p-2 text-[#0b0f14]">
          <Wallet size={24} />
        </div>

        <h1 className="text-2xl font-bold tracking-tight">
          Spendly<span className="text-app-success">.</span>
        </h1>
      </div>

      <nav aria-label="Main navigation" className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:flex lg:flex-col">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-1.5 py-2.5 text-xs font-medium transition-colors lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:py-3 lg:text-sm
              ${
                isActive
                  ? 'bg-emerald-400/10 text-app-success'
                  : 'text-app-muted hover:bg-app-foreground/5 hover:text-app-foreground'
              }`
            }
          >
            <Icon size={19} />
            <span className="truncate">{name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}