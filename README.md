# 🛒 ShopFlow — Inventory & Point of Sale (POS) Billing System

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-68a063?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-4.21+-black?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/React-18+-61dafb?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5+-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/JWT-Secure_Auth-d63aff?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License" />
</p>

---

## 🌟 Overview

**ShopFlow** is a modern, lightweight, full-stack **Inventory Management and Billing Web Application** designed for retail shops, supermarkets, and wholesale counters. Built with **Node.js, Express, MongoDB, and React (Vite)**, it provides a lightning-fast cashier billing workflow, automated inventory deductions, role-based access control, and an executive sales dashboard with interactive charts.

Designed with clean architecture and beginner-readable code, it avoids heavy UI frameworks in favor of clean native CSS, offering instant load times and zero dependency bloat.

---

## ✨ Key Features

### 🔐 1. Smart Authentication & Role-Based Access Control (RBAC)
- **Automatic First Admin**: The very first user to register on a fresh database automatically acquires the **`admin`** role. Every subsequent registration is automatically assigned the **`staff`** role.
- **Secure Password Hashing**: Passwords are encrypted using `bcryptjs` with salt rounds before database storage.
- **Stateless JWT Sessions**: 1-day expiration tokens passed via HTTP `Authorization: Bearer <token>` headers.
- **Route Guards**: Client-side and server-side protection preventing unauthorized access to administrative functions.

### 📦 2. Real-Time Product & Inventory Management
- **Catalog Operations**: Full CRUD for products (Admin only). Staff can view and search items.
- **Dynamic Search & Filtering**: Real-time case-insensitive keyword search and exact category filtering.
- **Server-Side Pagination**: Efficient pagination for catalogs with hundreds of items.
- **Low-Stock Visual Alerts**: Automated detection of items whose stock drops below their designated `lowStockLimit`, highlighted in prominent red across tables and dashboards.

### 🧾 3. Interactive Split-Screen Billing POS
- **Live Catalog & Cart**: Split-screen design with the product catalog on the left and the active customer cart on the right.
- **Stock-Guarded Checkout**: Quantity inputs prevent cashier mistakes by forbidding quantities beyond current shelf stock.
- **Tamper-Proof Pricing**: The client only sends `{ productId, quantity }`. Item names, unit prices, and subtotals are looked up and validated server-side against the database.
- **Atomic Stock Deduction**: Uses MongoDB `bulkWrite` with `$inc: { stock: -quantity }` to atomically decrement product quantities when a bill is generated.
- **Printable Invoices**: One-click invoice printing (`window.print()`) featuring custom `@media print` CSS that strips navigation bars, buttons, and backgrounds for clean thermal or A4 receipts.

### 📊 4. Real-Time Sales & Revenue Analytics (Admin)
- **KPI Summary Cards**: Live counts for Today's Sales (from 00:00), Current Month Revenue, Lifetime Bills, Total Products, and Low Stock Alerts.
- **7-Day Revenue Trend Line Chart**: Powered by Recharts and MongoDB Aggregation Pipelines (`$match`, `$group`, `$dateToString`), with automatic zero-filling for quiet days.
- **Top 5 Bestsellers Bar Chart**: Aggregation pipeline unwinds bill items to rank top-moving inventory by units sold and revenue generated.
- **Currency Formatting**: Clean currency formatting localized to Indian Rupee (`₹`) standard `en-IN`.

### 🛡️ 5. Production-Ready Security & Hardening
- **HTTP Header Protection**: Powered by `helmet` to mitigate clickjacking, XSS, and sniff attacks.
- **Brute-Force Rate Limiting**: `express-rate-limit` caps `/api/auth` endpoints to 100 requests per 15-minute window per IP.
- **CORS Configured**: Strict cross-origin request handling.

### 🧪 6. One-Click Demo Data Seed Script
- Populates 15 realistic products across 4 categories (`Stationery`, `Electronics`, `Groceries`, `Beverages`).
- Simulates 25 historical bills spread across the past 10 days to immediately populate all charts and analytics.

---

## 🏗️ Architecture & Project Structure

```text
shop-billing/
├── .gitignore
├── README.md
│
├── server/                         # Backend (Node.js & Express)
│   ├── config/
│   │   └── db.js                   # Mongoose MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       # Register, login, me, admin-test
│   │   ├── productController.js    # Catalog CRUD, search, low-stock
│   │   ├── billController.js       # 6-step billing transaction & history
│   │   └── dashboardController.js  # Revenue & sales aggregation pipelines
│   ├── middleware/
│   │   └── authMiddleware.js       # protect & adminOnly middleware
│   ├── models/
│   │   ├── User.js                 # User schema (name, email, role)
│   │   ├── Product.js              # Product schema (price, stock, limits)
│   │   └── Bill.js                 # Bill schema (items snapshot, total, number)
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth routes
│   │   ├── productRoutes.js        # /api/products routes
│   │   ├── billRoutes.js           # /api/bills routes
│   │   └── dashboardRoutes.js      # /api/dashboard routes
│   ├── seed.js                     # Mock catalog & bill generator
│   ├── server.js                   # Application entrypoint & middlewares
│   ├── .env.example                # Backend environment template
│   └── package.json
│
└── client/                         # Frontend (React 18 & Vite)
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── axios.js            # Axios client with JWT interceptor
    │   ├── components/
    │   │   ├── Navbar.jsx          # Role-aware responsive navigation
    │   │   └── ProtectedRoute.jsx  # Auth & admin route gatekeeper
    │   ├── context/
    │   │   └── AuthContext.jsx     # Global authentication provider
    │   ├── pages/
    │   │   ├── Login.jsx           # Sign in page
    │   │   ├── Register.jsx        # Account registration
    │   │   ├── Dashboard.jsx       # Analytics, Recharts, & low-stock alerts
    │   │   ├── Products.jsx        # Inventory table & modal forms
    │   │   ├── NewBill.jsx         # Split POS workstation & checkout
    │   │   ├── Bills.jsx           # Order history & receipts list
    │   │   └── BillDetails.jsx     # Printable invoice view
    │   ├── App.jsx                 # Routing tree & role redirects
    │   ├── main.jsx                # DOM mount & Context provider
    │   └── index.css               # Clean responsive styling & print media
    ├── .env.example                # Frontend environment template
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚡ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM 6, Recharts, Axios, Pure CSS3 |
| **Backend** | Node.js, Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **Security** | Helmet, Express Rate Limit, CORS |

---

## 🚀 Quickstart & Setup Guide

### 📋 Prerequisites

Before running the application, make sure you have:
1. **Node.js**: v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
2. **npm**: v9.0.0 or higher (bundled with Node.js)
3. **MongoDB**:
   - **Local**: MongoDB Community Server running on `mongodb://localhost:27017`
   - **Cloud (Alternative)**: A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster connection string.

---

### 📥 1. Clone the Repository

```bash
git clone https://github.com/your-username/shop-billing.git
cd shop-billing
```

---

### ⚙️ 2. Configure Environment Variables

#### Backend Configuration:
Navigate to the `server/` directory and configure `.env`:

```bash
cd server
cp .env.example .env
```

Verify or update the variables in `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shop_billing
JWT_SECRET=super_secret_jwt_key_replace_this_with_a_secure_random_string
```
*(If using MongoDB Atlas, replace `MONGO_URI` with your connection string: `mongodb+srv://<username>:<password>@cluster.mongodb.net/shop_billing?retryWrites=true&w=majority`)*

#### Frontend Configuration:
Navigate to the `client/` directory and configure `.env`:

```bash
cd ../client
cp .env.example .env
```

Content of `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 📦 3. Install Dependencies

You can install dependencies for both the backend and frontend:

#### Terminal 1 — Backend:
```bash
cd server
npm install
```

#### Terminal 2 — Frontend:
```bash
cd client
npm install
```

---

### 🏃 4. Run the Application

#### Start Backend Server:
```bash
cd server
npm start
```
*Backend runs on `http://localhost:5000`.*

#### Start Frontend Client:
```bash
cd client
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

---

### 🌱 5. Seed Demo Data (Optional but Recommended)

To populate the application with a realistic product catalog, sales trends, and inventory warnings:

1. Open your browser and go to `http://localhost:3000/register`.
2. Register your first account (e.g., `admin@shop.com`). **The first registered account automatically becomes the Admin.**
3. In your terminal, run the seed command inside the `server/` folder:

```bash
cd server
npm run seed
```

This will automatically populate:
- **15 Products** across Stationery, Electronics, Groceries, and Beverages.
- **25 Bills** distributed across the last 10 days.
- **Low-Stock Warnings** on items with depleted stock.

Log in at `http://localhost:3000/login` as Admin to immediately view the populated Dashboard!

---

## 🔌 API Reference Summary

All protected endpoints require the HTTP Header:
`Authorization: Bearer <token>`

### 🔐 Auth Endpoints (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user. 1st user becomes `admin`, others become `staff`. |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns signed JWT token. |
| `GET` | `/api/auth/me` | Protected | Returns profile details of currently logged-in user. |
| `GET` | `/api/auth/admin-test` | Admin Only | Validates admin role access. |

### 📦 Product Endpoints (`/api/products`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/products` | All Users | List products with `search`, `category`, `page`, and `limit`. |
| `GET` | `/api/products/low-stock` | All Users | Returns products where `stock <= lowStockLimit`. |
| `GET` | `/api/products/:id` | All Users | Returns a single product by ID. |
| `POST` | `/api/products` | Admin Only | Creates a new product. |
| `PUT` | `/api/products/:id` | Admin Only | Updates product details or stock. |
| `DELETE` | `/api/products/:id` | Admin Only | Permanently deletes a product. |

### 🧾 Billing Endpoints (`/api/bills`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bills` | All Users | Validates stock, decrements inventory, and creates bill. |
| `GET` | `/api/bills` | All Users | Admin views all bills; staff views only their own. |
| `GET` | `/api/bills/:id` | All Users | View specific bill (staff restricted to their own). |

### 📊 Dashboard Endpoints (`/api/dashboard`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/summary` | Admin Only | Today's sales, month's sales, total bills, and low stock count. |
| `GET` | `/api/dashboard/sales-last-7-days`| Admin Only | 7-day revenue trend with zero-filled gaps for charts. |
| `GET` | `/api/dashboard/top-products` | Admin Only | Top 5 bestsellers sorted by quantity sold. |

---

## 🖥️ User Workflow & Access Matrix

| Feature | Admin Role | Staff Role |
|---|:---:|:---:|
| Executive Analytics Dashboard | ✅ | ❌ |
| View Products Catalog & Low Stock Alerts | ✅ | ✅ |
| Create, Edit, & Delete Products | ✅ | ❌ |
| Create Bills & Sell Items | ✅ | ✅ |
| View All Historical Bills | ✅ | ❌ |
| View Personal Bills History | ✅ | ✅ |
| Print Customer Receipts | ✅ | ✅ |

---

## 🛠️ Deployment Instructions

### Deploying the Backend (e.g. Render, Railway, DigitalOcean)
1. Add environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`.
2. Build command: `npm install`
3. Start command: `node server.js`

### Deploying the Frontend (e.g. Vercel, Netlify)
1. Set the root directory to `client`.
2. Add environment variable: `VITE_API_URL=https://your-backend-api.com/api`.
3. Build command: `npm run build`
4. Output directory: `dist`

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Feel free to use, modify, and distribute it for personal and commercial projects.
