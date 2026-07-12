<div align="center">

# 🚌 TransitOps — Smart Fleet Management ERP

**A full-stack fleet operations platform for managing vehicles, drivers, trips, maintenance, fuel, and expenses — all in one place.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E=18.0.0-brightgreen)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-green)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Backend-Express.js-black)](https://expressjs.com/)

</div>

---

## 📸 Preview

| Dashboard | Trips | Reports |
|-----------|-------|---------|
| Real-time KPIs | Full trip lifecycle | Live analytics charts |

---

## 🗂️ Project Structure

```
TransitOps/                  ← Monorepo root
├── TransitOps/              ← Frontend (Vanilla HTML/CSS/JS)
│   ├── index.html           ← Login page
│   ├── dashboard.html       ← Live KPI dashboard
│   ├── vehicles.html        ← Vehicle management
│   ├── drivers.html         ← Driver management
│   ├── trips.html           ← Trip lifecycle management
│   ├── maintenance.html     ← Maintenance scheduling
│   ├── fuel-logs.html       ← Fuel log tracking
│   ├── expenses.html        ← Expense management
│   ├── reports.html         ← Analytics & reporting
│   ├── css/                 ← Stylesheets
│   └── js/
│       ├── api.js           ← Centralized API client (JWT)
│       └── app.js           ← UI utilities & theme manager
│
└── transitops-backend/      ← Backend (Node.js + Express + MongoDB)
    ├── server.js            ← Entry point
    ├── controllers/         ← Route handlers
    ├── services/            ← Business logic
    ├── models/              ← Mongoose schemas
    ├── routes/              ← REST API routes
    ├── middlewares/         ← Auth, validation, error handling
    ├── validators/          ← Joi validation schemas
    ├── utils/               ← Helpers, API response wrappers
    ├── seeders/             ← Database seed scripts
    └── .env.example         ← Environment template
```

---

## ✨ Features

- **🔐 JWT Authentication** — Secure login with access + refresh tokens
- **🚗 Vehicle Management** — Full CRUD, status tracking, driver assignment
- **👤 Driver Management** — Profiles, safety scores, license expiry alerts
- **🗺️ Trip Lifecycle** — Create → Dispatch → Complete/Cancel
- **🔧 Maintenance** — Schedule and complete maintenance records
- **⛽ Fuel Logs** — Track fuel consumption and costs per vehicle
- **💰 Expense Tracking** — Categorized operational expense management
- **📊 Live Analytics** — Monthly trends, fleet utilization, vehicle ROI
- **📥 CSV Export** — Export vehicles, drivers, trips, fuel logs, expenses
- **🌙 Dark Mode** — Full dark/light theme toggle

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18.0.0
- [MongoDB](https://www.mongodb.com/) (local or Atlas)
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/TransitOps.git
cd TransitOps
```

---

### 2. Set Up the Backend

```bash
cd transitops-backend

# Install dependencies
npm install

# Create environment file from template
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/transitops
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret_key_here
JWT_REFRESH_EXPIRE=30d
BCRYPT_SALT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
```

```bash
# Seed the database with sample data
npm run seed

# Start development server
npm run dev
```

The backend will start at **http://localhost:5000**

---

### 3. Run the Frontend

The frontend is pure HTML/CSS/JS — no build step required.

Open `TransitOps/index.html` directly in your browser, **or** serve it with any static file server:

```bash
# Using VS Code Live Server extension (recommended)
# Right-click index.html → "Open with Live Server"

# OR using npx
npx serve TransitOps
```

Then visit **http://localhost:3000** (or whatever port your server uses).

> **Important:** Make sure the backend is running first so the frontend can connect to the API.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/login` | User login |
| `GET` | `/api/v1/dashboard/stats` | Dashboard KPIs |
| `GET/POST` | `/api/v1/vehicles` | List / Create vehicles |
| `GET/POST` | `/api/v1/drivers` | List / Create drivers |
| `GET/POST` | `/api/v1/trips` | List / Create trips |
| `PUT` | `/api/v1/trips/:id/dispatch` | Dispatch a trip |
| `PUT` | `/api/v1/trips/:id/complete` | Complete a trip |
| `GET/POST` | `/api/v1/maintenance` | Maintenance records |
| `PUT` | `/api/v1/maintenance/:id/complete` | Complete maintenance |
| `GET/POST` | `/api/v1/fuel` | Fuel logs |
| `GET` | `/api/v1/fuel/stats` | Fuel analytics |
| `GET/POST` | `/api/v1/expenses` | Expenses |
| `GET` | `/api/v1/expenses/stats` | Expense analytics |
| `GET` | `/api/v1/export/vehicles` | CSV export |

---

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3 (custom design system), Vanilla JS
- Chart.js for analytics
- Font Awesome icons

### Backend
- **Runtime:** Node.js + Express.js
- **Database:** MongoDB + Mongoose ODM
- **Auth:** JWT (access + refresh tokens)
- **Validation:** Joi
- **Security:** Helmet, CORS, rate limiting, XSS protection
- **Logging:** Winston + Morgan

---

## 🔒 Security Notes

- Never commit your `.env` file — it's listed in `.gitignore`
- Change `JWT_SECRET` and `JWT_REFRESH_SECRET` to strong random strings in production
- Use MongoDB Atlas with IP whitelisting for production deployments
- Set `NODE_ENV=production` and configure `CORS_ORIGIN` to your frontend domain

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
Built with ❤️ for modern fleet operations
</div>
