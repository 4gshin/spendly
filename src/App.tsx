import { Wallet } from 'lucide-react'

function App() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center">
      <Wallet size={48} className="mb-4 text-emerald-400" />

      <h1 className="text-5xl font-bold">
        Spendly<span className="text-emerald-400">.</span>
      </h1>

      <p className="mt-3 text-slate-400">
        Personal Finance & Subscription Manager
      </p>
    </main>
  )
}

export default App