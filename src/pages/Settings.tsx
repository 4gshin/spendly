import { useState } from 'react'
import { Download, FlaskConical, Moon, ShieldCheck, Sun } from 'lucide-react'
import type { Theme } from '../interfaces/Theme'
import type { Currency } from '../interfaces/Currency'
import type { Transaction } from '../interfaces/Transaction'
import { exportTransactionsCsv } from '../utils/export'

interface Props {
  theme: Theme
  setTheme: (theme: Theme) => void
  currency: Currency
  transactions: Transaction[]
  isDemo: boolean
  onStartDemo: () => void
  onExitDemo: () => void
}

const themes = [
  { value: 'dark' as const, title: 'Dark', subtitle: 'Low-light workspace', Icon: Moon, background: '#0b0f14', surface: '#151b24', text: '#f8fafc' },
  { value: 'light' as const, title: 'Light', subtitle: 'Bright and clean', Icon: Sun, background: '#f4f7f9', surface: '#ffffff', text: '#14212e' },
]

export default function Settings({ theme, setTheme, currency, transactions, isDemo, onStartDemo, onExitDemo }: Props) {
  const [exportScope, setExportScope] = useState<'wallet' | 'all'>('wallet')
  const [exportMessage, setExportMessage] = useState('')
  const exportRows = exportScope === 'all' ? transactions : transactions.filter((item) => (item.currency ?? 'TRY') === currency)

  function exportData() {
    if (!exportRows.length) return
    exportTransactionsCsv(exportRows, isDemo)
    setExportMessage('CSV download requested.')
  }
  return (
    <div className="space-y-7">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="mt-2 text-app-muted">Personalize your Spendly workspace.</p>
      </header>
      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Appearance</h3>
        <p className="mt-1 text-sm text-app-muted">Choose how Spendly looks on this device.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {themes.map(({ value, title, subtitle, Icon, background, surface, text }) => (
            <button key={value} aria-pressed={theme === value} onClick={() => setTheme(value)}
              className={'rounded-xl border p-3 text-left transition-colors ' + (theme === value ? 'border-emerald-400 bg-emerald-400/5' : 'border-app-foreground/10 hover:border-app-foreground/25')}>
              <div aria-hidden="true" className="flex h-28 gap-2 rounded-lg border border-app-foreground/10 p-2.5" style={{ background }}>
                <div className="w-1/4 rounded-md p-2" style={{ backgroundColor: surface }}>
                  <div className="mb-2 h-2 w-3/4 rounded bg-emerald-400" />
                  <div className="h-1.5 w-full rounded opacity-20" style={{ backgroundColor: text }} />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-2 w-1/3 rounded opacity-70" style={{ backgroundColor: text }} />
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    <div className="rounded-md p-2" style={{ backgroundColor: surface }}><div className="h-2 w-2/3 rounded bg-emerald-400" /></div>
                    <div className="rounded-md p-2" style={{ backgroundColor: surface }}><div className="h-2 w-2/3 rounded bg-rose-400" /></div>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Icon size={19} className="text-app-muted" />
                <div className="flex-1"><p className="font-semibold">{title}</p><p className="text-xs text-app-muted">{subtitle}</p></div>
                {theme === value && <span className="text-xs font-medium text-app-success">Selected</span>}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-3 text-app-success"><FlaskConical size={21} /></div>
          <div>
            <h3 className="text-lg font-semibold">Demo workspace</h3>
            <p className="mt-1 text-sm text-app-muted">Explore six months of sample transactions, subscriptions and budgets. Your personal records are kept separate.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-app-muted">{isDemo ? 'Demo is active. Leaving discards demo edits.' : 'You are in your personal workspace.'}</p>
          <div className="flex flex-wrap gap-2">
            {isDemo ? (
              <>
                <button onClick={() => { if (window.confirm('Reset the sample workspace? Personal data will remain unchanged.')) onStartDemo() }} className="rounded-xl bg-app-foreground/5 px-4 py-3 text-sm hover:bg-app-foreground/10">Reset demo</button>
                <button onClick={onExitDemo} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#0b0f14]">Return to personal</button>
              </>
            ) : (
              <button onClick={onStartDemo} className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#0b0f14]">Start demo</button>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-3 text-app-success"><Download size={21} /></div>
          <div>
            <h3 className="text-lg font-semibold">Export transactions</h3>
            <p className="mt-1 text-sm text-app-muted">Download a CSV with dates, categories, amounts, currency, payment methods and notes.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="flex flex-wrap items-center gap-2 text-sm text-app-muted">
            <span>Export scope</span>
            <select value={exportScope} onChange={(event) => { setExportScope(event.target.value as 'wallet' | 'all'); setExportMessage('') }}
              className="rounded-xl border border-app-foreground/10 bg-app-bg px-3 py-3 text-app-foreground">
              <option value="wallet">Current wallet ({currency})</option>
              <option value="all">All currencies</option>
            </select>
          </label>
          <button onClick={exportData} disabled={!exportRows.length} className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#0b0f14] disabled:opacity-40"><Download size={17} /> Export CSV</button>
          <span className="text-sm text-app-muted">{exportRows.length} {isDemo ? 'sample ' : ''}transactions</span>
        </div>
        {exportMessage && <p role="status" className="mt-3 text-sm text-app-success">{exportMessage}</p>}
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-app-foreground/10 bg-app-panel p-5 sm:p-6">
        <ShieldCheck size={23} className="shrink-0 text-app-success" />
        <div><h3 className="font-semibold">Local-first privacy</h3><p className="mt-1 text-sm text-app-muted">Records and preferences are stored in this browser. Spendly does not connect to bank accounts or upload your financial records. Export a CSV before clearing browser data.</p></div>
      </section>
    </div>
  )
}
