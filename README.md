# 🔥 SPICY FOOD — Full-Stack Restaurant Website & Management System

**Taste the Real Spice, Enjoy the Real Flavour**

A complete, real-world full-stack restaurant platform built with **React + Vite + Tailwind CSS + Redux Toolkit** on the frontend and **Java 21 + Spring Boot 3 + Spring Security (JWT) + Spring Data JPA + MySQL 8** on the backend.

---

## 📁 Project Structure

```
SPICY-FOOD/
├── frontend/                  # React.js + Vite + Tailwind CSS
│   └── src/
│       ├── assets/            # Generated Hero, About & Chicken Biryani images
│       ├── components/
│       │   ├── common/        # Navbar, Footer, Logo, FoodCard, FoodDetailModal, CartDrawer, ProtectedRoute
│       │   └── tracking/      # OrderTracker (Visual stepper + Live GPS Map)
│       ├── data/              # Realistic initial restaurant data (foods, categories, coupons, orders)
│       ├── hooks/             # Reusable React hooks (useDebounce)
│       ├── layouts/           # MainLayout (Navbar + Footer + CartDrawer)
│       ├── pages/             # Home, Menu, Login, Register, ForgotPassword, Checkout, CustomerDashboard, AdminDashboard, PolicyPage
│       ├── redux/             # Redux Toolkit store + authSlice, cartSlice, restaurantSlice
│       ├── routes/            # AppRoutes with role-based ProtectedRoute guards
│       ├── services/          # Axios API client with JWT interceptor & token refresh
│       └── utils/             # Currency/date formatters & client-side PDF invoice generator (jsPDF)
│
├── backend/                   # Java 21 + Spring Boot 3 + Maven
│   └── src/main/
│       ├── java/com/spicyfood/
│       │   ├── config/        # SecurityConfig, WebSocketConfig, DataInitializer
│       │   ├── controller/    # Auth, Food, Category, Cart, Order, Payment, Invoice, Admin, Tracking
│       │   ├── dto/           # Validated request/response record DTOs
│       │   ├── entity/        # All 18 JPA entities + BaseEntity + Enums
│       │   ├── exception/     # GlobalExceptionHandler + custom exceptions
│       │   ├── invoice/       # OpenPDF server-side GST PDF invoice generator
│       │   ├── payment/       # Razorpay order creation & HMAC-SHA256 verification
│       │   ├── repository/    # Spring Data JPA repositories
│       │   ├── security/      # JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetailsService
│       │   ├── service/       # EmailService (async SMTP notifications)
│       │   └── tracking/      # OrderTrackingService (WebSocket real-time updates)
│       └── resources/
│           └── application.properties
│
└── database/
    └── schema.sql             # Standalone MySQL 8 DDL for all 18 tables in spicyfood_db
```

---

## 🚀 Quick Start Instructions

### 1. Frontend Setup (Works Immediately with Rich Interactive Data!)

```bash
cd SPICY-FOOD/frontend
npm install
npm run dev
```
Open **http://localhost:5173**

**Quick Demo Logins (one-click buttons on `/login`):**
- **Customer**: `customer@spicyfood.in` / `customer123`
- **Admin**: `admin@spicyfood.in` / `admin123`

> Note: When the Spring Boot backend is not running, the frontend automatically runs in smooth standalone demo mode with `localStorage` persistence so adding foods in Admin immediately updates the Menu, placing orders updates Admin Orders, and updating order status reflects live in the Customer Tracker!

### 2. MySQL 8 Database Setup

```bash
mysql -u root -p < SPICY-FOOD/database/schema.sql
```
*(Spring Boot also runs with `createDatabaseIfNotExist=true` and `ddl-auto=update`, and `DataInitializer` automatically seeds roles, admin/customer accounts, categories, popular dishes, coupons, and restaurant settings on first boot.)*

### 3. Spring Boot Backend Setup

Set your environment variables (optional for basic local dev):
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="YourLong256BitRandomSecretKeyHere"
$env:RAZORPAY_KEY_ID="rzp_test_..."
$env:RAZORPAY_KEY_SECRET="your_razorpay_secret"
```

Run the backend:
```bash
cd SPICY-FOOD/backend
mvn spring-boot:run
```
Backend API base URL: **http://localhost:8080/api**

---

## 🔌 REST API Endpoints

| Module | Method & Path | Access |
|---|---|---|
| Auth | `POST /api/auth/register` | Public |
| Auth | `POST /api/auth/login` | Public |
| Auth | `POST /api/auth/refresh` | Public |
| Auth | `POST /api/auth/forgot-password` | Public |
| Foods | `GET /api/foods`, `GET /api/foods/{id}` | Public |
| Admin Foods | `POST /api/admin/foods`, `PUT/DELETE /api/admin/foods/{id}` | ADMIN |
| Categories | `GET /api/categories` | Public |
| Admin Categories | `POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/{id}` | ADMIN |
| Cart | `GET /api/cart`, `POST /api/cart/add`, `PUT /api/cart/update`, `DELETE /api/cart/remove/{id}` | Auth |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/{id}` | Auth |
| Admin Orders | `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status` | ADMIN |
| Payments | `POST /api/payments/create-order`, `POST /api/payments/verify`, `GET /api/payments/history` | Auth |
| Invoices | `GET /api/invoices/{orderId}/download` | Auth |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/reports`, `GET /api/admin/customers` | ADMIN |
| Tracking | `GET /api/tracking/{orderId}` | Auth |
| Tracking | `PUT /api/tracking/{orderId}/status`, `POST /api/tracking/location` | ADMIN / DELIVERY |
| WebSocket | `ws://localhost:8080/ws` → subscribe `/topic/orders/{orderId}` | Auth |
