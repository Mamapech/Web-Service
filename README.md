# Project Webservice

An online shop for gadgets (laptops, earbuds, watches and so on) that I built to practice full stack web development. It grew out of my earlier KUShop project and I kept adding things to it: orders, an admin page, product options and a map at checkout.

Frontend is Vue 3 + Vite, backend is Express 5 on Node.js, and the database is PostgreSQL.

![home](docs/screenshots/home.png)

## What it does

As a customer you can:

- search products and filter by category, brand or price (the filters stay in the URL so you can share the link)
- pick a color and a size/storage option, and the price, picture and stock change with it
- compare up to 3 products side by side
- add to cart and check out. The address can be filled in from a map or the GPS button
- see your orders, follow the status (pending, paid, shipped, delivered) or cancel before it ships
- sign up, log in, change your name and profile picture

As an admin you get a dashboard (revenue, orders, low stock), you can add/edit/delete products with their options and pictures, and you can update order status.

Some backend things I spent time on:

- Placing an order runs inside a transaction and locks the variant rows with `SELECT ... FOR UPDATE`. If two people try to buy the last one at the same time, only one order goes through and stock never goes negative.
- All queries use parameters (`$1`, `$2`...) so input can't be injected into SQL.
- Passwords are hashed with bcrypt. Login gives a JWT, and admin routes check the role.
- Errors come back with proper status codes (400, 401, 403, 404, 409).
- API docs with Swagger at `/api-docs`, and API tests using Node's built-in test runner.

| Products | Product page |
| --- | --- |
| ![](docs/screenshots/products.png) | ![](docs/screenshots/product-detail.png) |
| Compare | Cart |
| ![](docs/screenshots/compare.png) | ![](docs/screenshots/cart.png) |
| Admin dashboard | Admin products |
| ![](docs/screenshots/admin-dashboard.png) | ![](docs/screenshots/admin-products.png) |

## Running it locally

You need Node.js 20+ and PostgreSQL 14+.

### 1. Database

Create an empty database called `webservice`, either in pgAdmin or with:

```bash
createdb -U postgres webservice
```

If you don't have Postgres installed, `docker compose up -d` starts one with user/password `postgres`/`postgres`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `DB_USER` / `DB_PASSWORD` to your Postgres login. Change `JWT_SECRET` to any long random string. `ADMIN_EMAIL` and `ADMIN_PASSWORD` are used to create the admin account.

Then create the tables and sample data, and start the server:

```bash
npm run db:setup
npm run dev
```

The API runs on http://localhost:3000 and the docs are at http://localhost:3000/api-docs.
Running `db:setup` again resets everything back to the sample data.

### 3. Frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

To log in as admin use the email and password from `backend/.env` (default `admin@webservice.test` / `Admin123!`). For a normal account just sign up on the site.

### Tests

After `db:setup`, inside `backend`:

```bash
npm test
```

### If something goes wrong

- `password authentication failed`: the DB password in `backend/.env` is wrong
- `database "webservice" does not exist`: create the database first (step 1)
- `permission denied for schema public`: your DB user doesn't own the database. In pgAdmin as `postgres` run `ALTER DATABASE webservice OWNER TO <user>;` and `ALTER SCHEMA public OWNER TO <user>;`
- the site says it can't load the store: the backend isn't running
- CORS error: `CLIENT_URL` in `backend/.env` has to match the frontend URL

## Folders

```
backend/
  db/            schema.sql + sample products
  scripts/       setup-db.js (npm run db:setup)
  src/
    controllers/ auth, products, orders, admin
    middleware/  JWT check, image upload, error handler
    routes/      all routes
    docs/        swagger.yaml
  tests/
frontend/
  src/
    views/       pages (shop, product, cart, checkout, orders, admin)
    components/
    stores/      Pinia: auth, cart, compare
    api/         axios client
```

## Database

Tables: `members`, `categories`, `brands`, `products`, `product_variants`, `orders`, `order_items`.

A product is the model (e.g. Aurora Book 14) and a variant is the thing you actually buy (Midnight, 512GB) with its own SKU, price, stock and picture. `order_items` copies the name and price at the time of purchase, so old orders don't change if a product is edited or deleted later. Money columns are `NUMERIC`, not float.

## API

| Method | Endpoint | Who |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | anyone |
| GET, PATCH | `/api/auth/me` | logged in |
| POST | `/api/auth/me/avatar` | logged in |
| GET | `/api/products`, `/api/products/:id` | anyone |
| GET | `/api/brands`, `/api/categories` | anyone |
| POST, PUT, DELETE | `/api/products`, `/api/products/:id` | admin |
| POST | `/api/products/:id/image` | admin |
| POST, GET | `/api/orders` | logged in |
| GET | `/api/orders/:id` | owner or admin |
| POST | `/api/orders/:id/cancel` | owner |
| GET | `/api/admin/stats`, `/api/admin/orders` | admin |
| PATCH | `/api/admin/orders/:id/status` | admin |

## TODO

- real payment (Omise or Stripe test mode)
- reviews
- forgot password
- deploy somewhere
