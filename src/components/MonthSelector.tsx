import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatMonth, offsetMonth } from '../utils/finance'

interface Props {
  month: string
  onChange: (month: string) => void
}

export default function MonthSelector({ month, onChange }: Props) {
  return (
    <div className="flex shrink-0 items-center gap-1 rounded-xl border border-app-foreground/10 bg-app-panel p-1.5 text-sm">
      <button type="button" aria-label="Previous month" disabled={month <= "1901-01"} onClick={() => onChange(offsetMonth(month, -1))}
        className="rounded-lg p-2 text-app-muted hover:bg-app-foreground/10 hover:text-app-foreground disabled:opacity-40">
        <ChevronLeft size={17} />
      </button>
      <input type="month" aria-label="Select month" title={formatMonth(month)} value={month}
        min="1901-01" max="9998-12"
        onChange={(event) => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value) && event.target.value >= '1901-01' && event.target.value <= '9998-12') onChange(event.target.value) }}
        className="min-w-0 bg-transparent px-1 py-1.5 font-medium outline-none" />
      <button type="button" aria-label="Next month" disabled={month >= "9998-12"} onClick={() => onChange(offsetMonth(month, 1))}
        className="rounded-lg p-2 text-app-muted hover:bg-app-foreground/10 hover:text-app-foreground disabled:opacity-40">
        <ChevronRight size={17} />
      </button>
    </div>
  )
}
