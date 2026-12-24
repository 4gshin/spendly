import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { FlaskConical, Moon, Sun } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import CurrencySelector from '../components/CurrencySelector'
import type { Currency } from '../interfaces/Currency'
import type { Theme } from '../interfaces/Theme'

interface Props {
  currency: Currency
  setCurrency: (currency: Currency) => void
  theme: Theme
  setTheme: (theme: Theme) => void
  isDemo: boolean
  onStartDemo: () => void
  onExitDemo: () => void
}

export default function AppLayout({
  currency,
  setCurrency,
  theme,
  setTheme,
  isDemo,
  onStartDemo,
  onExitDemo,
}: Props) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="min-h-screen bg-app-bg">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-app-panel focus:px-4 focus:py-3 focus:text-app-foreground">Skip to content</a>
      <Sidebar />

      <main id="main-content" className="min-w-0 p-4 sm:p-5 md:p-8 lg:ml-64">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-center justify-end gap-3">
            {!isDemo && (
              <button onClick={onStartDemo} className="flex items-center gap-2 rounded-xl border border-app-foreground/10 bg-app-panel px-3 py-3 text-sm font-medium text-app-success hover:border-emerald-400">
                <FlaskConical size={17} /> Try demo
              </button>
            )}
            <span className="hidden text-sm text-app-muted sm:inline">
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

          {isDemo && (
            <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2 text-sm">
                <FlaskConical size={19} className="shrink-0 text-app-success" />
                <span><strong className="text-app-success">Demo workspace</strong> <span className="text-app-muted">· Sample data only</span></span>
              </div>
              <button onClick={onExitDemo} title="Discard demo changes and return to your personal workspace"
                className="rounded-lg bg-app-panel px-3 py-2 text-xs font-semibold text-app-success">Exit demo</button>
            </div>
          )}

          <Outlet />
        </div>
      </main>
    </div>
  )
}