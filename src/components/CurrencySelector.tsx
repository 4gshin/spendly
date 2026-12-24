import type { Currency } from '../interfaces/Currency'

interface Props {
  currency: Currency
  onChange: (currency: Currency) => void
}

export default function CurrencySelector({
  currency,
  onChange,
}: Props) {
  return (
    <select
      value={currency}
      onChange={(e) => onChange(e.target.value as Currency)}
      aria-label="Wallet currency"
      className="rounded-xl border border-white/10 bg-[#151b24] px-4 py-3 text-sm outline-none focus:border-emerald-400"
    >
      <option value="TRY">🇹🇷 TRY (₺)</option>
      <option value="USD">🇺🇸 USD ($)</option>
      <option value="EUR">🇪🇺 EUR (€)</option>
      <option value="AZN">🇦🇿 AZN (₼)</option>
    </select>
  )
}