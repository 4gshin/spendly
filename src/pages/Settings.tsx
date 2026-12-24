import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../interfaces/Theme'

interface Props {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const themes = [
  { value: 'dark' as const, title: 'Dark', subtitle: 'Low-light workspace', Icon: Moon, background: '#0b0f14', surface: '#151b24', text: '#f8fafc' },
  { value: 'light' as const, title: 'Light', subtitle: 'Bright and clean', Icon: Sun, background: '#f4f7f9', surface: '#ffffff', text: '#14212e' },
]

export default function Settings({ theme, setTheme }: Props) {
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
    </div>
  )
}
