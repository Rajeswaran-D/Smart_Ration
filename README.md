# Smart Ration

Smart Ration is a web application prototype for managing ration-shop products, customer entitlements, pickup bookings, and order processing. It includes a role-based Express API and static HTML/CSS/JavaScript pages for customer, employee, and administrator workflows.

## Features

- **Customers:** Sign up and log in, view profile and remaining quota, browse products, book a pickup slot, place orders, and review order history.
- **Employees:** Verify customer card IDs, view customers and pending orders assigned to their shop, and process orders.
- **Administrators:** View dashboard statistics, manage products and stock, and maintain customer and employee records.
- **Access control:** JWT-based authentication with customer, employee, and admin roles.
- **Data model:** MySQL tables managed with Prisma for users, customers, employees, products, orders, stock history, and audit logs.

## Technology

- Node.js and Express 5
- MySQL and Prisma ORM
- JWT and bcrypt for authentication
- HTML, CSS, and vanilla JavaScript frontend

## Run the API locally

### Requirements

- Node.js 18 or newer
- MySQL server

1. Create a MySQL database, for example `smart_ration`.
2. Install the backend dependencies:

   ```bash
   cd backend
   npm install
   ```

3. Copy `backend/.env.example` to `backend/.env` and set your local database connection and a private signing secret:

   ```dotenv
   DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/smart_ration"
   JWT_SECRET="replace-with-a-long-random-secret"
   PORT=3000
   ```

4. Generate the Prisma client and apply the schema to your database:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. Start the API from the `backend` directory:

   ```bash
   node index.js
   ```

The API listens on <http://localhost:3000>. Check that it is running at <http://localhost:3000/api/health>.

> Keep `.env` private and out of version control. Use your own database credentials and a strong, unique `JWT_SECRET`.

## API routes

| Route | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | API health check. |
| `POST /api/auth/signup` | Public | Register a customer. |
| `POST /api/auth/login` | Public | Customer login. |
| `POST /api/auth/employee-login` | Public | Employee login. |
| `GET /api/public/products` | Public | Browse available products. |
| `/api/customer/*` | Customer JWT | Profile, order history, slot booking, and order placement. |
| `/api/employee/*` | Employee JWT | Card verification, shop orders, customer list, and order processing. |
| `/api/admin/*` | Admin JWT | Dashboard, product/stock, employee, and customer management. |

Protected endpoints expect an `Authorization: Bearer <token>` header. See `backend/routes/` and `backend/controllers/` for the current endpoint details.

## Frontend

The static pages are in `frontend/` (including login, shop, order, receipt, employee, and admin views). Serve these files with a local static-file server during development. Some frontend API URLs may need to be aligned with the route prefixes listed above before all browser workflows operate end to end.

## Project structure

```text
Smart_Ration/
├── backend/
│   ├── controllers/   # Request handlers
│   ├── middleware/    # JWT and role checks
│   ├── prisma/        # Prisma schema
│   ├── routes/        # Express API routes
│   ├── index.js       # API entry point
│   └── package.json
└── frontend/          # Static HTML, CSS, and JavaScript pages
```

This repository is a development prototype. Configure and test it with non-production data before deploying it or handling real customer information.
