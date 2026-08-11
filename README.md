# Ecommerce Fullstack Project

A full-stack ecommerce application with a React single-page frontend and an Express/Sequelize REST API. Supports product search, cart management, delivery-option selection, order placement, and per-item shipment tracking.

---

## Tech Stack

**Frontend**
| | |
|---|---|
| Framework | React 19 |
| Build tool | Vite 6 |
| Routing | React Router 7 |
| HTTP client | Axios |
| Dates | Day.js |
| Testing | Vitest 3 + React Testing Library + jsdom |

**Backend**
| | |
|---|---|
| Runtime | Node.js (ES modules) |
| Framework | Express 4 |
| ORM | Sequelize 6 |
| Database | SQLite (via `sql.js`, persisted to `database.sqlite`) |
| Dev tooling | nodemon |

---

## Features

- **Product catalog** — grid of products with ratings, pricing, and per-product quantity selection
- **Search** — query is held in the URL (`/?search=socks`), so results are shareable and survive a refresh
- **Cart** — add items, live quantity badge in the header, inline quantity editing with keyboard (Enter/Escape) support, and item removal
- **Checkout** — order summary with three delivery options per item; selecting one recalculates the estimated delivery date and the payment summary
- **Payment summary** — item totals, shipping, tax, and order total computed server-side
- **Orders** — order history with a "Buy again" action that re-adds an item to the cart
- **Tracking** — per-item shipment page with a progress bar derived from order time and estimated delivery time
- **404 handling** — catch-all route for unmatched URLs

---

## Architecture

```
Browser
   │
   ▼
Vite dev server  :5173 ──── proxies /api and /images ────▶  Express API  :3000
   │                                                            │
   │  React SPA                                                 ▼
   │  ├── React Router (client-side routing)              Sequelize ORM
   │  └── Axios (data fetching)                                 │
   │                                                            ▼
   └── Cart state lifted to App.jsx,                    SQLite (sql.js)
       refreshed via loadCart() after mutations
```

Cart state lives in `App.jsx` and is passed down alongside a `loadCart` callback. Components that mutate the cart call the API and then `loadCart()`, so the server stays the single source of truth rather than the client optimistically guessing.

During development, Vite proxies `/api` and `/images` to port 3000, which keeps the frontend origin-relative and avoids CORS handling in the browser.

---

## Getting Started

**Prerequisites:** Node.js 18+ and npm.

### 1. Backend

```bash
cd ecommerce-backend
npm install
npm run dev
```

Runs on **http://localhost:3000**. On first start the database is seeded from `defaultData/` and persisted to `database.sqlite`.

### 2. Frontend

In a second terminal:

```bash
cd ecommerce-frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**. Both servers must be running — the frontend proxies its API calls to the backend.

---

## API Reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List products. Supports `?search=<term>` |
| `GET` | `/api/delivery-options` | List delivery options. `?expand=estimatedDeliveryTime` adds computed delivery timestamps |
| `GET` | `/api/cart-items` | List cart items. `?expand=product` embeds full product objects |
| `POST` | `/api/cart-items` | Add to cart — `{ productId, quantity }`. Merges into an existing row if present |
| `PUT` | `/api/cart-items/:productId` | Update `quantity` and/or `deliveryOptionId` |
| `DELETE` | `/api/cart-items/:productId` | Remove a cart item |
| `GET` | `/api/orders` | List orders. `?expand=products` embeds product details |
| `GET` | `/api/orders/:orderId` | Fetch a single order |
| `POST` | `/api/orders` | Create an order from the current cart, then clear it |
| `GET` | `/api/payment-summary` | Totals, shipping, tax, and order total for the current cart |
| `POST` | `/api/reset` | Reset the database back to seed data |

---

## Testing

```bash
cd ecommerce-frontend
npx vitest run        # single run
npx vitest            # watch mode
```

Current suite: **5 tests across 3 files**, all passing.

- `src/utils/money.test.js` — unit tests for currency formatting
- `src/pages/home/Product.test.jsx` — component tests including add-to-cart interaction
- `src/pages/home/HomePage.test.jsx` — integration test with mocked API responses

Tests run in jsdom and use React Testing Library, asserting on rendered output and user interactions rather than implementation details. Axios is mocked at the module boundary so tests need no running backend.

---

## Project Structure

```
.
├── ecommerce-frontend/         # React frontend
│   ├── src/
│   │   ├── components/         # Shared UI (Header)
│   │   ├── pages/
│   │   │   ├── home/           # Product grid, search
│   │   │   ├── checkout/       # Cart, delivery options, payment summary
│   │   │   ├── orders/         # Order history
│   │   │   ├── TrackingPage.jsx
│   │   │   └── NotFoundErrorPage.jsx
│   │   ├── utils/              # formatMoney helper
│   │   └── App.jsx             # Routes + cart state
│   └── vite.config.js          # Dev server proxy config
│
└── ecommerce-backend/          # Express API
    ├── models/                 # Sequelize models
    ├── routes/                 # Route handlers per resource
    ├── defaultData/            # Seed data
    └── server.js               # App entry point
```

Pages are organised by feature, with each page broken into focused presentational components (for example, checkout splits into `OrderSummary`, `DeliveryOptions`, `CartItemDetails`, and `PaymentSummary`) rather than a single large file.

---

## Notes

- The database resets to seed data whenever it is recreated, so cart and order state is not expected to survive a fresh setup.
- `POST /api/reset` is available to restore seed data on demand during development.
