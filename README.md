# Spendly.

**Personal Finance & Subscription Manager**

Spendly is a responsive, local-first personal finance dashboard built with React and TypeScript. It combines transaction management, recurring subscriptions, monthly budgets and financial analytics in one workspace.

Start with **Try demo** to explore sample records immediately, or create your own transactions in the personal workspace.

## Screenshots

![Spendly dashboard in demo mode](docs/dashboard.png)

![Spendly filtered transactions](docs/transactions.png)

![Spendly analytics in light theme](docs/analytics.png)

## Features

- **Transactions:** add, list, edit, delete, search by title, category, payment method or note, filter by type and month, and read notes on desktop and mobile.
- **Overview:** all-time totals, current-month cash flow, recent transactions, budget watch and subscription renewals.
- **Multi-currency wallets:** separate TRY, USD, EUR and AZN balances; no implicit currency conversion.
- **Subscriptions:** monthly and yearly plans, renewal dates, pause/resume, cost estimates and payment recording. A recorded payment creates an expense and advances its renewal date; it does not move real money.
- **Budgets:** category-specific monthly limits, progress bars, spending alerts and separate monthly records.
- **Analytics:** six-month cash flow trend, monthly totals and spending by category using recorded transactions.
- **Appearance:** light and dark themes with persisted preferences.
- **Demo workspace:** fictional sample data for all supported wallets, isolated from personal records. Leaving demo mode discards sample changes.
- **CSV export:** export the active wallet or all currencies from the current workspace.
- **Local-first storage:** records and preferences stay in the current browser using LocalStorage.

## Technology stack

- React, TypeScript and Vite
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- LocalStorage

## Run locally

Requirements: Node.js 22.12 or newer and npm.

```bash
git clone https://github.com/4gshin/spendly.git
cd spendly
npm ci
npm run dev
```

```bash
npm run lint
npm run build
npm run preview
```

## Project structure

```text
src/
  components/    Reusable forms, navigation, selectors and overview panels
  constants/     Shared categories
  hooks/         Local persistence and isolated workspaces
  interfaces/    TypeScript data models
  layouts/       Responsive application shell
  pages/         Overview, Transactions, Subscriptions, Budgets, Analytics, Settings
  utils/         Financial calculations, date handling, demo records and CSV export
public/
  _redirects     Single-page application routing on Netlify
netlify.toml     Build configuration
```

## Deploy to Netlify

Connect the public GitHub repository to Netlify and select the main branch. The included configuration runs `npm run build` and publishes `dist`. The redirect file supports direct navigation and refreshes on React Router pages.

## Data and privacy

Spendly is a frontend project; it has no account system, cloud synchronization, banking API or automatic financial transactions. Currency wallets are independent. Records are stored per browser and may be lost if browsing data is cleared. CSV exports are generated on-device. Demo screenshots contain fictional records, not personal financial information.

## Project context

Developed as a Software Persona Web Development project, demonstrating frontend CRUD operations, reusable components, TypeScript interfaces, local persistence, responsive design and deployment preparation.
