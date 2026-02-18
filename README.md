# CRMPro — Multi-Tenant SaaS CRM System

A full-stack multi-tenant SaaS CRM platform built with the **MERN stack** (MongoDB, Express, React, Node.js). Features JWT authentication, role-based access control, sales pipeline management, dashboard analytics, and activity logging.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│  Frontend (React + Vite)                    │
│  ├── Auth Pages (Login / Register)          │
│  ├── Dashboard (Analytics & Charts)         │
│  ├── Customers (CRUD + Search)              │
│  ├── Deals (CRUD + Stage Management)        │
│  ├── Pipeline (Kanban Board)                │
│  ├── Activities (Timeline)                  │
│  └── Team (User Management)                 │
├─────────────────────────────────────────────┤
│  Backend API (Express.js)                   │
│  ├── JWT Authentication                     │
│  ├── Role-Based Authorization               │
│  ├── Tenant Isolation Middleware            │
│  └── RESTful API Endpoints                  │
├─────────────────────────────────────────────┤
│  Database (MongoDB)                         │
│  ├── Tenants (Companies)                    │
│  ├── Users (Per-tenant)                     │
│  ├── Customers (Per-tenant)                 │
│  ├── Deals (Per-tenant)                     │
│  └── Activities (Audit Log)                 │
└─────────────────────────────────────────────┘
```

## 🔥 Features

### Multi-Tenancy
- Each company operates in complete isolation
- Data is scoped per tenant at the database query level
- Separate dashboards and analytics per tenant

### Authentication & Authorization
- **JWT-based authentication** with secure token management
- **Role-based access control** with 3 roles:
  - **Admin** — Full access, can manage users, delete records
  - **Manager** — Can manage customers/deals, limited user management
  - **Sales** — Can only see assigned customers/deals

### Sales Pipeline
- Kanban-style drag-and-drop pipeline board
- 6 deal stages: Lead → Qualified → Proposal → Negotiation → Won/Lost
- Auto-probability calculation based on stage
- Deal value tracking and expected close dates

### Dashboard Analytics
- KPI cards (Customers, Deals, Pipeline Value, Win Rate)
- Revenue trend charts (last 6 months)
- Customer status breakdown (pie chart)
- Pipeline stage analysis (bar chart)
- Top sales performers leaderboard
- Recent activity feed
- Recent customers list

### Activity Logging
- Comprehensive audit trail for all actions
- Timeline view with filtering
- Tracks deal stage changes, customer updates, logins, etc.

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally or MongoDB Atlas URI

### Setup

1. **Clone & Install Backend**
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment**
   Edit `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/saas-crm
   JWT_SECRET=your_secret_key_here
   JWT_EXPIRES_IN=7d
   ```

3. **Seed Database**
   ```bash
   cd backend
   npm run seed
   ```

4. **Start Backend**
   ```bash
   npm run dev
   ```

5. **Install & Start Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

6. **Open** http://localhost:5173

### Demo Credentials

| Company Slug | Email | Password | Role |
|---|---|---|---|
| `acme-corporation` | `admin@acme.com` | `password123` | Admin |
| `acme-corporation` | `sarah@acme.com` | `password123` | Manager |
| `acme-corporation` | `mike@acme.com` | `password123` | Sales |
| `globaltech-solutions` | `admin@globaltech.com` | `password123` | Admin |

## 📁 Project Structure

```
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth & authorization
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Helpers (JWT, logging, seeder)
│   └── server.js        # Express app entry
│
├── frontend/
│   └── src/
│       ├── components/  # Layout, Sidebar, Header, Modal
│       ├── context/     # Auth context (React Context)
│       ├── pages/       # All page components
│       ├── services/    # Axios API layer
│       └── index.css    # Complete design system
```

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register company + admin |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/customers` | ✅ | List customers |
| POST | `/api/customers` | ✅ | Create customer |
| PUT | `/api/customers/:id` | ✅ | Update customer |
| DELETE | `/api/customers/:id` | Admin/Manager | Delete customer |
| GET | `/api/deals` | ✅ | List deals |
| GET | `/api/deals/pipeline` | ✅ | Pipeline view |
| POST | `/api/deals` | ✅ | Create deal |
| PUT | `/api/deals/:id` | ✅ | Update deal |
| DELETE | `/api/deals/:id` | Admin/Manager | Delete deal |
| GET | `/api/dashboard` | ✅ | Analytics data |
| GET | `/api/activities` | ✅ | Activity log |
| GET | `/api/users` | ✅ | List team |
| POST | `/api/users` | Admin | Create user |
| PUT | `/api/users/:id` | Admin/Manager | Update user |
| DELETE | `/api/users/:id` | Admin | Delete user |

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, React Router, Recharts, React Icons, Axios
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs
- **Database:** MongoDB
- **Styling:** Custom CSS Design System (Dark Theme)
