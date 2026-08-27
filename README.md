# Store Rating Platform

A full-stack web application where registered users can browse stores and submit 1–5 star ratings. Built with **Express.js**, **Prisma ORM**, **PostgreSQL**, **React (Vite)**, and **Tailwind CSS**, with JWT-based authentication and role-based access control (RBAC) for three roles: **System Administrator**, **Normal User**, and **Store Owner**.

## Features by role

**System Administrator**
- Dashboard with total users, total stores, and total ratings submitted.
- Create normal users, admin users, and store owners.
- Create stores and assign them to an existing store-owner account.
- View, search, filter, and sort user and store listings.
- Delete users and stores.

**Normal User**
- Register and log in.
- Search stores by name and address.
- View each store's overall rating and their own submitted rating.
- Submit or update a 1–5 star rating per store.
- Update their password.

**Store Owner**
- Log in and view their assigned store's average rating.
- View the list of customers who rated their store, with individual scores.
- Update their password.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Express.js (Node.js) |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Frontend | React 18 (Vite) |
| Routing/State | React Router DOM v6, React Context API |
| HTTP client | Axios |
| Styling | Tailwind CSS |

## Validation rules

| Field | Rule |
|---|---|
| Name | 20–60 characters |
| Address | Max 400 characters |
| Password | 8–16 characters, at least 1 uppercase letter and 1 special character |
| Email | Standard email format |
| Rating | Integer, 1–5 |

## Project structure

```
store-rating-app/
├── backend/            # Express API + Prisma schema
└── frontend/           # React (Vite) client
```

See `backend/` and `frontend/` for the detailed internal layout — each file is commented.

## Prerequisites

- Node.js v18+
- npm v9+ (or yarn v1.22+)
- A running PostgreSQL v14+ server (local install, Docker, or a hosted instance like Supabase/Neon/Railway)

## Setup

### 1. Database

Create an empty PostgreSQL database, e.g.:

```bash
psql -U postgres -c "CREATE DATABASE store_rating_db;"
```

(Or use any Postgres provider — just note the connection string.)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set `DATABASE_URL` to your PostgreSQL connection string, and set a strong `JWT_SECRET`. Then:

```bash
npx prisma migrate dev --name init   # creates tables in your database
npm run seed                         # creates a default admin account
npm run dev                          # starts the API on http://localhost:5000
```

The seed script prints the default admin's email/password (also configurable via `.env`, default `admin@storerating.com` / `Admin@1234`). **Log in and change this password after first use.**

### 3. Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:5000/api, adjust if needed
npm run dev             # starts the client on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

## Typical workflow

1. Log in as the seeded admin.
2. In **Admin → Users**, create a user with the **Store owner** role (this just creates the account; it isn't a store yet).
3. In **Admin → Stores**, click **Add store** and assign it to that store-owner account.
4. Register a normal user (or have the admin create one), then browse `/stores`, search, and submit ratings.
5. Log in as the store owner to see the store's average rating and the list of raters.

## API overview

| Method & path | Access | Purpose |
|---|---|---|
| `POST /api/auth/signup` | Public | Register a normal user |
| `POST /api/auth/login` | Public | Log in (all roles) |
| `GET /api/auth/me` | Authenticated | Current user's profile |
| `PATCH /api/auth/update-password` | Authenticated | Change own password |
| `GET /api/admin/dashboard-stats` | Admin | User/store/rating totals |
| `GET /api/admin/users` | Admin | List/search/filter/sort users |
| `POST /api/admin/users` | Admin | Create a user (any role) |
| `GET /api/admin/users/:id` | Admin | User detail |
| `DELETE /api/admin/users/:id` | Admin | Delete a user |
| `GET /api/admin/store-owners/available` | Admin | Store owners without an assigned store |
| `GET /api/admin/stores` | Admin | List/search/sort stores |
| `POST /api/admin/stores` | Admin | Create a store, assign an owner |
| `DELETE /api/admin/stores/:id` | Admin | Delete a store |
| `GET /api/stores` | Normal user | Browse/search stores with own rating |
| `POST /api/stores/:storeId/rate` | Normal user | Submit/update a rating |
| `DELETE /api/stores/:storeId/rate` | Normal user | Remove own rating |
| `GET /api/owner/dashboard` | Store owner | Store average rating + rater list |

## Notes on design decisions

- **Single login endpoint** (`POST /api/auth/login`) issues the same JWT shape (`{ userId, role }`) for every role; the frontend routes users to the right dashboard based on the `role` claim.
- **One rating per user per store** is enforced at the database level via a `@@unique([userId, storeId])` constraint on `Rating`, and the rating endpoint uses an upsert so resubmitting updates the existing row instead of creating duplicates.
- **Passwords** are hashed with bcrypt (10 salt rounds) and never returned by any API response.
- **RBAC** is enforced server-side via `authenticateToken` + `authorizeRoles` middleware on every protected route — the frontend's `<ProtectedRoute>` is a UX convenience, not the security boundary.
