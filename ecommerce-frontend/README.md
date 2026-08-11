# Ecommerce Frontend

React single-page application for the [Ecommerce Fullstack Project](../README.md). Handles product browsing and search, cart management, checkout, order history, and shipment tracking.

Consumes the REST API in [`../ecommerce-backend`](../ecommerce-backend).

---

## Stack

| | |
|---|---|
| React 19 | UI, with hooks for all state |
| Vite 6 | Dev server and build tool |
| React Router 7 | Client-side routing |
| Axios | HTTP client |
| Day.js | Delivery date formatting |
| Vitest + React Testing Library | Testing, in jsdom |

---

## Running

The backend must be running on port 3000 first — see [its README](../ecommerce-backend/README.md).

```bash
npm install
npm run dev
```

Opens on **http://localhost:5173**.

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npx vitest run` | Run the test suite once |
| `npx vitest` | Run tests in watch mode |

---

## Routes

| Path | Page |
|---|---|
| `/` | Product grid — supports `?search=<term>` |
| `/checkout` | Cart review, delivery options, payment summary |
| `/orders` | Order history |
| `/tracking/:orderId/:productId` | Shipment progress for one item |
| `*` | Not-found page |

---

## Structure

```
src/
├── App.jsx                  # Routes + cart state
├── components/
│   └── Header.jsx           # Nav, search bar, cart badge
├── pages/
│   ├── home/                # HomePage, ProductsGrid, Product
│   ├── checkout/            # CheckoutPage, OrderSummary, DeliveryOptions,
│   │                        #   CartItemDetails, PaymentSummary, DeliveryDate
│   ├── orders/              # OrdersPage, OrdersGrid, OrderHeader, OrderDetailsGrid
│   ├── TrackingPage.jsx
│   └── NotFoundErrorPage.jsx
└── utils/
    └── money.js             # Cent-to-dollar formatting
```

Each page is split into focused components rather than one large file — checkout, for example, separates the order summary, delivery options, per-item details, and payment totals.

---

## Implementation Notes

**Server as the source of truth.** Cart state lives in `App.jsx` and is passed down with a `loadCart` callback. Components that mutate the cart call the API, then `loadCart()` to re-fetch. This avoids optimistic local updates drifting out of sync with the server.

**Search lives in the URL.** The search term is read from the query string with `useSearchParams` rather than component state, so results are shareable, bookmarkable, and survive a refresh. `HomePage` re-fetches whenever the term changes.

**Dev proxy instead of CORS.** `vite.config.js` proxies `/api` and `/images` to `localhost:3000`, keeping all requests origin-relative so the frontend needs no knowledge of the backend's host.

**Derived UI state.** The tracking page computes delivery progress from the order and estimated-delivery timestamps, then drives both the progress bar width and which status label is highlighted from that single value.

---

## Testing

```bash
npx vitest run
```

**5 tests across 3 files:**

- `src/utils/money.test.js` — currency formatting
- `src/pages/home/Product.test.jsx` — rendering and add-to-cart interaction
- `src/pages/home/HomePage.test.jsx` — integration test over the product grid

Tests use React Testing Library and assert on rendered output and user interactions rather than internal state. Axios is mocked at the module boundary, so no running backend is required.
