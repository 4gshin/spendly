import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import CurrencySelector from '../components/CurrencySelector'
import type { Currency } from '../interfaces/Currency'

interface Props {
  currency: Currency
  setCurrency: (currency: Currency) => void
}

export default function AppLayout({
  currency,
  setCurrency,
}: Props) {
  return (
    <div className="min-h-screen bg-[#0b0f14]">
      <Sidebar />

      <main className="p-5 md:p-8 lg:ml-64">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-center justify-end gap-3">
            <span className="text-sm text-slate-400">
              Wallet currency
            </span>

            <CurrencySelector
              currency={currency}
              onChange={setCurrency}
            />
          </div>

          <Outlet />
        </div>
      </main>
    </div>
  )
}