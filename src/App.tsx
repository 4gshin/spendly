import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'

function FeaturePage({ title }: { title: string }) {
  return (
    <section>
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="mt-3 text-slate-400">
        Coming soon.
      </p>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard transactions={[]} />} />

          <Route
            path="transactions"
            element={<FeaturePage title="Transactions" />}
          />

          <Route
            path="subscriptions"
            element={<FeaturePage title="Subscriptions" />}
          />

          <Route
            path="budgets"
            element={<FeaturePage title="Budgets" />}
          />

          <Route
            path="analytics"
            element={<FeaturePage title="Analytics" />}
          />

          <Route
            path="settings"
            element={<FeaturePage title="Settings" />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App