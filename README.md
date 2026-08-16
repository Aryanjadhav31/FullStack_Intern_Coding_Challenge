# Store Rating Platform (Full-Stack Monorepo - MongoDB & Mongoose)

A comprehensive full-stack enterprise web application for rating and managing stores with unified single-login authentication and strict Role-Based Access Control (RBAC) for **System Administrators**, **Store Owners**, and **Customers**.

---

## 🌟 Tech Stack

- **Frontend:** React.js (ES Modules, JSX) + Vite + React Router v6 + Axios + Tailwind CSS
- **Backend:** Node.js (v18+) + Express.js (ES Modules `import`/`export`)
- **Database:** MongoDB (running locally at `mongodb://localhost:27017`) managed via **MongoDB Compass**
- **ODM:** Mongoose (Schema validation, indexes, aggregation pipeline)
- **Authentication:** JWT (JSON Web Tokens) with Bearer token authentication & role middleware
- **Password Hashing:** Bcrypt (`bcryptjs`)
- **Validation:** Zod + Mongoose schema validation

---

## 📁 Monorepo Directory Structure

```
/
├── backend/
│   ├── seed.js                  # MongoDB seed script (Admin, Owners, Customers, Stores, Ratings)
│   ├── src/
│   │   ├── config/              # Mongoose DB connection singleton (db.js)
│   │   ├── controllers/         # Auth, Admin, Store, and Owner business logic
│   │   ├── middlewares/         # JWT auth, role validation, Mongoose error handling
│   │   ├── models/              # Mongoose Schemas (User.js, Store.js, Rating.js)
│   │   ├── routes/              # Express API route endpoints
│   │   ├── validators/          # Zod validation schemas
│   │   ├── app.js               # Express application configuration
│   │   └── server.js            # Server entry point
│   ├── package.json
│   ├── .env.example
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Navbar, ProtectedRoute, StarRating, Pagination, Modals
│   │   ├── context/             # AuthContext (state management & token storage)
│   │   ├── pages/               # Login, Signup, Admin Dashboard, Admin Users, Admin Stores, Owner Dashboard, User Stores
│   │   ├── services/            # Axios API client with request/response interceptors
│   │   ├── utils/               # Client-side validation logic
│   │   ├── App.jsx              # Router & layout setup
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Tailwind & glassmorphism theme tokens
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🔑 Demo Access Credentials

| Role | Email | Password | Permissions & Dashboard |
|---|---|---|---|
| **System Admin** | `admin@storerating.com` | `Admin@12345` | Platform metrics, User management (filter/sort/add/details), Store registry (filter/sort/add/assign owner) |
| **Store Owner** | `owner.apex@storerating.com` | `Owner@12345` | Store overall average rating score, total rating counts, customer raters breakdown table |
| **Customer** | `user.john@storerating.com` | `User@12345` | Store discovery, search by name/address, overall rating view, interactive 1–5 star rating submission/update |

---

## 🚀 Quick Setup & Installation Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB**: Running locally on `mongodb://localhost:27017` (Inspected via **MongoDB Compass**)

---

### Step 1: Backend Setup & Database Seeding

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Verify `.env` file configuration:
   ```env
   PORT=5000
   MONGODB_URI="mongodb://localhost:27017/store-rating-app"
   JWT_SECRET="store_rating_platform_super_secret_jwt_key_2026"
   JWT_EXPIRES_IN="7d"
   CORS_ORIGIN="http://localhost:5173"
   ```

4. Seed local MongoDB instance with initial Admin, Store Owners, Customers, Stores, and Ratings:
   ```bash
   npm run seed
   ```

5. Open **MongoDB Compass**, connect to `mongodb://localhost:27017`, and inspect the `store-rating-app` database with `users`, `stores`, and `ratings` collections.

6. Start backend development server:
   ```bash
   npm run dev
   ```
   *Backend server runs at `http://localhost:5000`.*

---

### Step 2: Frontend Setup

1. Open a new terminal window and navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start Vite development server:
   ```bash
   npm run dev
   ```
   *Frontend web app runs at `http://localhost:5173`.*

---

## ⚡ API Endpoint Documentation Summary

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/signup` — Public registration (Enforces `NORMAL_USER` role).
- `POST /api/auth/login` — Single login endpoint for all roles. Returns JWT token & user info.
- `POST /api/auth/logout` — Logout user session.
- `PUT /api/auth/update-password` — Protected endpoint. Requires `currentPassword` & `newPassword`.

### 🛡️ Admin Endpoints (`/api/admin`) - Restricted to `ADMIN`
- `GET /api/admin/dashboard` — Returns `{ totalUsers, totalStores, totalRatings }`.
- `POST /api/admin/users` — Register user with any role (`ADMIN`, `NORMAL_USER`, `STORE_OWNER`).
- `POST /api/admin/stores` — Register store and link store owner account.
- `GET /api/admin/users` — User directory with multi-column filtering (`?name=&email=&address=&role=`), sorting (`?sortBy=&order=`), and pagination (`?page=&limit=`).
- `GET /api/admin/stores` — Store directory with filtering, sorting, pagination, and calculated average ratings.
- `GET /api/admin/users/:id` — Full user details; if Store Owner, includes store ratings.

### 🏪 Customer Store Endpoints (`/api/stores`) - Restricted to `NORMAL_USER`
- `GET /api/stores` — List stores with `overallRating` and `myRating` (user's submitted rating or `null`), supports search (`?name=&address=`), sort, and pagination.
- `POST /api/stores/:storeId/ratings` — Upsert customer rating (1 to 5 stars) for store.

### 📊 Store Owner Endpoints (`/api/owner`) - Restricted to `STORE_OWNER`
- `GET /api/owner/dashboard` — Store details, computed average rating score, and detailed table of customer raters (`name`, `email`, `rating`, `ratedAt`).

---

## 📐 Validation Rules Matrix

| Field | Constraint | Rule Enforcement | Error Message |
|---|---|---|---|
| **Name** | Required, 20–60 chars | `minlength: 20, maxlength: 60` | `"Name must be at least 20 characters long"` |
| **Address** | Required, max 400 chars | `maxlength: 400` | `"Address cannot exceed 400 characters"` |
| **Password** | 8–16 chars, 1 upper, 1 special | `^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$` | `"Password must be 8-16 characters with at least one uppercase letter and one special character"` |
| **Email** | Valid email format | `match: EMAIL_REGEX` | `"Invalid email address format"` |
| **Rating** | Integer 1 to 5 | `min: 1, max: 5` | `"Rating score must be an integer between 1 and 5"` |

---

## 🛠️ MongoDB & Mongoose Engineering Highlights

1. **Aggregation Pipeline for Store Ratings**: Store overall ratings are calculated dynamically on query read using MongoDB `$aggregate` pipeline (`$match` -> `$group` with `$avg`).
2. **Compound Unique Index**: `Rating` model has a compound unique index `{ userId: 1, storeId: 1 }` powering Mongoose `Rating.findOneAndUpdate(..., { upsert: true, new: true })`.
3. **Mongoose Error Handling**: Centralized error middleware captures Mongoose `ValidationError` (400) and `E11000` duplicate key errors (409).
