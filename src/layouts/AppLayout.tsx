import { Outlet } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import CurrencySelector from '../components/CurrencySelector'
import type { Currency } from '../interfaces/Currency'
import type { Theme } from '../interfaces/Theme'

interface Props {
  currency: Currency
  setCurrency: (currency: Currency) => void
  theme: Theme
  setTheme: (theme: Theme) => void
}

export default function AppLayout({
  currency,
  setCurrency,
  theme,
  setTheme,
}: Props) {
  return (
    <div className="min-h-screen bg-app-bg">
      <Sidebar />

      <main className="p-5 md:p-8 lg:ml-64">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-center justify-end gap-3">
            <span className="text-sm text-app-muted">
              Wallet currency
            </span>

            <CurrencySelector
              currency={currency}
              onChange={setCurrency}
            />
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="rounded-xl border border-app-foreground/10 bg-app-panel p-3 text-app-muted hover:text-app-foreground">
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>

          <Outlet />
        </div>
      </main>
    </div>
  )
}