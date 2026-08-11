# Ecommerce Backend

REST API for the [Ecommerce Fullstack Project](../README.md). Serves products, cart, delivery options, orders, and payment totals to the [React frontend](../ecommerce-frontend).

---

## Stack

| | |
|---|---|
| Node.js (ES modules) | Runtime |
| Express 4 | HTTP server and routing |
| Sequelize 6 | ORM |
| SQLite via `sql.js` | Default database, persisted to `database.sqlite` |
| nodemon | Dev reloading |

---

## Running

```bash
npm install
npm run dev
```

Listens on **http://localhost:3000** (override with the `PORT` env var).

On first start the database is created and seeded from `defaultData/`.

| Script | Purpose |
|---|---|
| `npm run dev` | Start with nodemon (reloads on change) |
| `npm start` | Start without reloading |

---

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List products. `?search=<term>` filters by name and keywords |
| `GET` | `/api/delivery-options` | List delivery options. `?expand=estimatedDeliveryTime` adds computed delivery timestamps |
| `GET` | `/api/cart-items` | List cart items. `?expand=product` embeds full product objects |
| `POST` | `/api/cart-items` | Add to cart — `{ productId, quantity }`. Increments quantity if the item already exists |
| `PUT` | `/api/cart-items/:productId` | Update `quantity` and/or `deliveryOptionId` |
| `DELETE` | `/api/cart-items/:productId` | Remove a cart item |
| `GET` | `/api/orders` | List orders. `?expand=products` embeds product details |
| `GET` | `/api/orders/:orderId` | Fetch a single order |
| `POST` | `/api/orders` | Create an order from the current cart, then empty the cart |
| `GET` | `/api/payment-summary` | Item total, shipping, tax, and order total for the current cart |
| `POST` | `/api/reset` | Restore the database to seed data |

Product images are served statically from `/images`.

Requests are validated before they reach the database — unknown products, invalid delivery options, and out-of-range quantities return `400` with an error message rather than failing at the ORM layer.

---

## Data Model

| Model | Notes |
|---|---|
| `Product` | Catalog entry — name, price in cents, image, rating, keywords |
| `DeliveryOption` | Shipping tier — delivery days and price in cents |
| `CartItem` | Product in the cart — quantity and chosen delivery option |
| `Order` | Placed order — order time, total cost, and product line items |

Monetary values are stored as **integer cents** throughout to avoid floating-point rounding errors.

Order totals are computed server-side at placement time: per-item cost plus shipping, then tax applied to the subtotal. Estimated delivery timestamps are derived from the delivery option's day count at the moment the order is created.

---

## Database

By default the API runs on SQLite compiled to WebAssembly (`sql.js`), so it needs no database server — the file `database.sqlite` is written after each write operation.

`models/index.js` also supports a hosted relational database. If `RDS_HOSTNAME`, `RDS_USERNAME`, and `RDS_PASSWORD` are set, Sequelize connects to MySQL or Postgres instead (`DB_TYPE` selects the dialect), with no changes to route or model code.

---

## Structure

```
.
├── server.js         # App entry — middleware, route mounting, seeding
├── models/           # Sequelize models and DB connection
├── routes/           # One router per resource
├── defaultData/      # Seed data
└── images/           # Static product images
```

---

## Attribution

This backend is based on the starter API from [SuperSimpleDev's ecommerce course](https://github.com/SuperSimpleDev/ecommerce-project). The [frontend](../ecommerce-frontend) is my own implementation against it.
