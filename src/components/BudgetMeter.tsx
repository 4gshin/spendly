interface Props {
  percentage: number
  label: string
}

export default function BudgetMeter({ percentage, label }: Props) {
  const capped = Math.min(Math.max(percentage, 0), 100)
  const color = percentage > 100 ? 'bg-red-400' : percentage >= 80 ? 'bg-amber-400' : 'bg-emerald-400'
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(capped)} aria-valuetext={Math.round(percentage) + '% of budget spent'}
      className="h-2.5 overflow-hidden rounded-full bg-app-foreground/8">
      <div className={'h-full rounded-full transition-all ' + color} style={{ width: capped + '%' }} />
    </div>
  )
}
