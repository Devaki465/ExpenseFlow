# ExpenseFlow

A full-stack personal expense tracker built with **React**, **TypeScript**, **Node.js**, **Express.js**, and **atomic JSON file storage** (no database required). Designed with Indian Rupee (**INR / ₹**) formatting, `en-IN` number grouping, and `DD/MM/YYYY` date display.

---

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Transactions
![Transactions](docs/screenshots/transactions.png)

### Budgets
![Budgets](docs/screenshots/budgets.png)

---

## Features

- **Financial Dashboard:** Real-time summary cards for total income, total expenses, current monthly balance, all-time balance, and net savings rate.
- **Interactive Analytics:**
  - 6-month **Income vs. Expense** bar chart (Recharts).
  - Monthly **Expense Breakdown** donut chart with category percentages.
  - **Recent Transactions** feed and **Monthly Financial Overview** panel.
- **Transaction Management:** Full CRUD (add, edit, delete with confirmation modal) with preset income and expense categories, inline client validation, and server-side Zod validation.
- **Search, Filter & Sort:** Server-powered search (title, category, notes), type filter, category filter, month/all-months/custom date-range scoping, and sorting by date or amount.
- **CSV Export:** Server-generated RFC-4180 CSV download honoring active filters, with spreadsheet formula-injection neutralization.
- **Monthly Category Budgets:** Upsertable monthly spending limits per expense category with live progress bars, remaining/over-budget calculations, and **Safe / Warning (≥80%) / Exceeded (>100%)** alerts surfaced across the Dashboard, Budgets page, and navigation badge.
- **Responsive UI:** Desktop sidebar, mobile slide-over drawer (`Escape` to close), mobile bottom navigation bar, and table-to-card adaptation.
- **Atomic JSON Persistence:** Temp-file + rename writes, in-process serialized write queue, and exclusive first-run seeding so existing user data is never overwritten on restart.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3, Recharts 2, Lucide React |
| **Backend** | Node.js, Express.js 4, TypeScript, Zod 4, CORS, `tsx` |
| **Storage** | Local JSON files (`server/data/transactions.json`, `server/data/budgets.json`) |

---

## Project Folder Structure

```text
ExpenseFlow/
├── package.json                       # Root scripts (dev, build, typecheck, start)
├── .gitignore
├── README.md
├── client/                            # React + Vite + Tailwind frontend
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts                 # /api dev proxy + Rollup vendor chunking
│   └── src/
│       ├── main.tsx
│       ├── index.css
│       ├── App.tsx                    # App shell, navigation, shared modal & sync
│       ├── api/
│       │   └── client.ts              # Typed fetch wrapper & ApiError class
│       ├── hooks/
│       │   ├── useMonthFilter.ts
│       │   └── useToast.ts
│       ├── types/
│       │   └── index.ts
│       ├── utils/
│       │   ├── categories.ts          # Lucide icon & color mappings
│       │   └── format.ts              # INR (en-IN), K/L/Cr & DD/MM/YYYY helpers
│       ├── components/
│       │   ├── layout/                # Sidebar, Header, Toast
│       │   ├── dashboard/             # SummaryCards, AlertBanner, charts, overview
│       │   ├── transactions/          # Filters, Table, TransactionModal, DeleteConfirmModal
│       │   └── budgets/               # BudgetCard, BudgetModal
│       └── pages/
│           ├── DashboardPage.tsx
│           ├── TransactionsPage.tsx
│           └── BudgetsPage.tsx
└── server/                            # Express + TypeScript REST API backend
    ├── package.json
    ├── tsconfig.json
    ├── data/                          # Demo seed JSON data (auto-created if missing)
    │   ├── transactions.json          # 25 realistic Indian sample transactions
    │   └── budgets.json               # 6 monthly category budgets (2026-12)
    └── src/
        ├── index.ts                   # Bootstrap, seeding & graceful shutdown
        ├── app.ts                     # Express app, CORS, routes & error handling
        ├── config/
        │   └── categories.ts          # Single source of truth for categories & thresholds
        ├── lib/
        │   ├── csv.ts                 # RFC-4180 CSV serializer & injection guard
        │   ├── format.ts              # Rounding & month helpers
        │   ├── jsonStore.ts           # Atomic, queued JSON file store
        │   └── store.ts               # Store instances & first-run sample seeding
        ├── middleware/
        │   ├── errorHandler.ts        # AppError & JSON error responses
        │   └── validate.ts            # Zod body/query validation middleware
        ├── validators/
        │   ├── transaction.schema.ts
        │   └── budget.schema.ts
        ├── services/
        │   ├── transaction.service.ts
        │   ├── budget.service.ts
        │   └── analytics.service.ts
        ├── routes/
        │   ├── meta.routes.ts
        │   ├── transactions.routes.ts
        │   ├── budgets.routes.ts
        │   └── analytics.routes.ts
        └── types/
            └── index.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (tested on Node v24)
- **npm** 9+

### Installation

Install dependencies for the root workspace, backend, and frontend:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### Running in Development

Start both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend Client (http://localhost:5173, proxies /api -> :5000)
npm run dev:client
```

### Type-Checking & Production Build

```bash
npm run typecheck   # Type-check server and client
npm run build       # Build server (dist/) and client (dist/)
npm start           # Run compiled backend (node server/dist/index.js)
```

> **Note:** In development, Vite proxies `/api` requests to `http://localhost:5000`. Optional environment variables for the backend: `PORT` (default `5000`) and `CLIENT_ORIGIN` (default `http://localhost:5173`).

---

## REST API Overview

Base URL: `/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check (`currency: "INR"`) |
| `GET` | `/categories` | Allowed income and expense categories |
| `GET` | `/transactions` | List transactions (`search`, `type`, `category`, `month`, `startDate`, `endDate`, `sortBy`, `sortOrder`) |
| `GET` | `/transactions/export` | Download filtered transactions as CSV (`text/csv`) |
| `GET` | `/transactions/:id` | Get a single transaction by ID |
| `POST` | `/transactions` | Create a transaction (`201 Created`) |
| `PUT` | `/transactions/:id` | Update a transaction |
| `DELETE` | `/transactions/:id` | Delete a transaction (`204 No Content`) |
| `GET` | `/budgets?month=YYYY-MM` | List budgets with live `spent`, `remaining`, `percentage`, and `status` |
| `PUT` | `/budgets` | Create or update a budget for `(month, category)` |
| `DELETE` | `/budgets/:id` | Delete a budget (`204 No Content`) |
| `GET` | `/analytics/summary?month=YYYY-MM` | Monthly income, expenses, balance, all-time balance, recent items, and active alerts |
| `GET` | `/analytics/monthly?months=6&endMonth=YYYY-MM` | Monthly income vs. expense trend series (`1–24` months) |
| `GET` | `/analytics/categories?month=YYYY-MM&type=expense` | Category totals, counts, and percentages |

All error responses follow a consistent JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [{ "field": "amount", "message": "Amount must be greater than 0" }]
  }
}
```

---

## JSON File Storage

ExpenseFlow stores data directly in two local files with no database dependency:

- `server/data/transactions.json` — Array of transaction objects (`amount` stored as a positive finite number rounded to 2 decimal places; direction indicated by `type: "income" | "expense"`).
- `server/data/budgets.json` — Array of monthly category budgets (uniqueness enforced per `(month, category)`).

**Safety guarantees:**
- **No accidental overwrites:** Initial seeding uses exclusive file creation (`flag: 'wx'`). If either file already exists, it is left untouched on server restart.
- **Atomic writes:** Every mutation writes to a temporary `*.tmp` file and renames it into place so crashes never leave a truncated JSON file.
- **Serialized updates:** An in-process promise queue serializes read-modify-write operations so rapid concurrent requests cannot lose updates.
- **Computed totals:** Dashboard metrics, category percentages, and budget spent/remaining/status values are always computed live from JSON data—never duplicated on disk.

> **Privacy tip:** The tracked `server/data/*.json` files contain fictional Indian demo data (25 transactions across Jul–Dec 2026 and 6 budgets for `2026-12`). If you fork this repo for personal use with real financial records, avoid committing changes to `server/data/*.json` (or re-add `server/data/*.json` to `.gitignore`).

---

## Known Limitations & Future Improvements

- **Single-user local app:** No authentication, user accounts, or multi-device sync.
- **Single-process persistence:** The in-process write queue is suitable for a single Node.js instance; running multiple server workers concurrently would require a database or file lock.
- **Planned enhancements:** Recurring transactions, custom user-defined categories, year-over-year comparison views, dark mode toggle, and automated unit/integration tests.
