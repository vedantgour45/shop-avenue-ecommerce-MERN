# ShopAvenue E-Commerce Platform

A premium, full-stack e-commerce application built with the MERN stack (MongoDB, Express, React, Node.js). ShopAvenue offers a curated shopping experience with a modern, responsive UI, adaptive light/dark themes, and robust administrative capabilities.

---

## 📖 About the Project

ShopAvenue is designed to provide users with a sophisticated online shopping experience. It bridges the gap between everyday essentials and exclusive premium finds, delivering an elegant user interface backed by a powerful and scalable backend. 

Key features include:
- **Responsive & Modern UI:** A sleek, fully responsive storefront featuring interactive product cards, categorized browsing, and an intuitive checkout flow.
- **Adaptive Theming:** Seamlessly transitions between Light and Dark modes.
- **Robust Admin Dashboard:** Comprehensive management of products, orders, categories, and user accounts.
- **Secure Authentication:** JWT-based authentication with OTP verification.

---

## 📚 Documentation

For a deep dive into the project's technical decisions, architecture, and design, refer to the detailed documentation:

**Frontend Documentation:**
- [Design Specifications](./docs/frontend/DESIGN.md)
- [Frontend Architecture](./docs/frontend/architecture.md)
- [Data Flow & State Management](./docs/frontend/data-flow.md)
- [Product Requirements Document (PRD)](./docs/frontend/prd.md)
- [User Journey Mapping](./docs/frontend/userJourney.md)

**Backend Documentation:**
- [Backend Architecture](./docs/backend/architecture.md)
- [Data Flow & API Endpoints](./docs/backend/data-flow.md)
- [Product Requirements Document (PRD)](./docs/backend/prd.md)
- [User Journey Mapping](./docs/backend/userJourney.md)

---

## 🌊 Application Flow

### 1. User Journey (Storefront)
- **Browsing:** Users land on the `HomePage` showcasing premium products, feature highlights, and curated categories.
- **Authentication:** Users can register and verify their accounts via OTP or sign in.
- **Shopping:** The `ProductListingPage` supports advanced filtering, searching, and pagination. Users can view detailed product pages and add items to their Cart or Wishlist.
- **Checkout:** A streamlined checkout flow handles order placement and secure payment integration (Razorpay).
- **Order Management:** Users can track their past orders and update account details.

### 2. Admin Journey (Admin Panel)
- **Dashboard:** At-a-glance analytics and overview of sales.
- **Inventory Management:** Full CRUD capabilities for Products and Categories.
- **Order Fulfillment:** Admins can view customer orders and update shipping statuses (Pending -> Processing -> Shipped -> Delivered).
- **User Management:** Oversee registered users and their verification status.

---

## 🚀 Getting Started

Follow these steps to set up and run the application in a local development environment.

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas)
- NPM or Yarn

### 1. Clone the Repository
Ensure you are in the root directory (`ecommerce/`).

### 2. Setup the Backend
Open a terminal and navigate to the server folder:
```bash
cd server
```
Install the dependencies:
```bash
npm install
```
Configure your environment variables in `server/.env` (e.g., `PORT`, `MONGO_URI`, `JWT_SECRET`, etc.).

Start the backend development server:
```bash
npm run dev
```

### 3. Setup the Frontend
Open a new terminal and navigate to the client folder:
```bash
cd client
```
Install the dependencies:
```bash
npm install
```
Configure your environment variables in `client/.env` (e.g., `VITE_API_URL`).

Start the frontend development server:
```bash
npm run dev
```

The application will now be running concurrently. Open your browser and navigate to `http://localhost:5173` (or the port specified by Vite) to view the storefront!

---

## 🔐 Demo Credentials

To explore the platform without creating a new account, you can use the following pre-configured demo credentials:

### Admin Account
Gain access to the backend management dashboard (`/admin`).
- **Email:** `admin@shopavenue.com`
- **Password:** `password123`

### User Accounts
Experience the standard customer checkout and shopping flow using any of these seeded accounts:

| Name | Email | Password |
|---|---|---|
| Aarav Sharma | `aarav.sharma@gmail.com` | `password123` |
| Priya Mehta | `priya.mehta@gmail.com` | `password123` |
| Rohan Verma | `rohan.verma@yahoo.com` | `password123` |
| Sneha Iyer | `sneha.iyer@outlook.com` | `password123` |
| Karan Patel | `karan.patel@gmail.com` | `password123` |
| Nisha Gupta | `nisha.gupta@gmail.com` | `password123` |

*(Note: These are just dummy accounts seeded for demonstration purposes in local/staging environments. You can also create your own account from scratch using the `/register` page and verify it using the OTP sent to your email!)*
