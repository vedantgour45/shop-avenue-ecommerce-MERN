# ShopAvenue - Frontend Product Requirements Document

## 1. Project Overview

**Product Name:** ShopAvenue
**Type:** Full-stack E-commerce Web Application
**Target Users:** Online shoppers and store administrators
**Platform:** Web (React SPA)
**Currency:** INR (Indian Rupees)
**Theme:** Light/Dark mode support with premium aesthetic

---

## 2. Core Features

### 2.1 Storefront Features

#### Home Page (`/`)
- Hero section with animated parallax text ("Discover what inspires you.")
- Feature highlights (Free Shipping, Secure Payment, Easy Returns, Premium Quality)
- Category browsing grid (top 6 categories with Lucide icons)
- Product showcase grid (top 8 products sorted by rating, floating deck card effect)
- Call-to-action section ("Ready to Discover More?")
- Stats display (10K+ Customers, 500+ Products, 4.9★ Rating, 2-3 Days Delivery)

#### Product Browsing
- **Product Listing Page** (`/products`)
  - Paginated product grid with configurable rows per page (10, 25, 50)
  - Search by product name/description (case-insensitive regex)
  - Filter by category (by category ID or name)
  - Sort by: name, price, rating (ascending/descending)
  - Responsive grid: 2 cols (mobile) → 3 cols (tablet) → 4 cols (desktop)
  - Product cards with hover floating deck animation

- **Product Details Page** (`/products/:id`)
  - Full product image display
  - Product name, description, price, stock availability
  - Category display with icon
  - Rating and number of reviews
  - Quantity selector (max limited by stock)
  - Add to cart / Add to wishlist buttons
  - Product reviews section (sorted by newest)
  - Write review form (only if purchased and authenticated)
  - Delete own review capability

#### Categories Page (`/categories`)
- Grid display of all categories
- Each category shows Lucide icon, name, and product count
- Links to filtered product listing by category
- Admin can manage categories (create/edit/delete with cover images)

#### Cart (`/cart`)
- Add to cart from product page
- Quantity update (increase/decrease, bounded by stock)
- Remove item from cart
- Running total calculation
- Free shipping threshold indicator (free shipping on orders > ₹999)
- Shipping fee: ₹99 for orders below threshold
- Cart persisted in localStorage (`shopavenue-cart`)
- Redirect to checkout on "Proceed to Checkout"
- Empty cart state with CTA to browse products

#### Wishlist (`/wishlist`)
- Add/remove products from wishlist
- Server-synced wishlist (stored in User model)
- Wishlist products displayed in card grid
- Optimistic UI updates with React Query

#### Checkout (`/checkout`)
- Protected route (requires authentication)
- Multi-step: Address form → Payment → Success
- Address form validation (Zod schema):
  - Full name (min 2 chars)
  - Phone (10 digits)
  - Street address (min 5 chars)
  - City, State, Country (min 2 chars)
  - PIN code (6 digits)
- Pre-filled name from user profile
- Default country: "India"
- Order summary with subtotal, shipping, grand total
- Razorpay payment integration
- Payment success → Order placed → Cart cleared → Confirmation email sent
- Payment failure handling with user feedback
- Redirects to orders page on success

#### Orders (`/orders`, `/orders/:id`)
- **Orders List** (`/orders`): Paginated list of user's orders
  - Order ID, date, item count, total amount, status badge
  - Click to view order detail
- **Order Detail** (`/orders/:id`):
  - Order status timeline (pending → processing → shipped → delivered)
  - Visual timeline with icons and progress indicators
  - Cancelled state display
  - Item list with product image, name, quantity, price
  - Delivery address display
  - Total amount summary
  - Back to orders navigation

#### User Profile (`/profile`)
- View and edit user information
- Display user name, email, role
- Logout capability

---

### 2.2 Authentication & Authorization

#### Registration Flow
1. User fills registration form (name, email, password)
2. Server creates user with hashed password (bcrypt, 10 salt rounds)
3. Server generates 6-digit OTP, stores with 10-minute expiry
4. Server sends OTP via email (Gmail SMTP via Nodemailer)
5. User redirected to OTP verification page
6. User enters OTP → Server validates → Marks user as verified
7. Auto-login after successful verification

#### Login
- Email + password authentication
- JWT token returned (30-day expiry)
- Token stored in Redux + localStorage (`shopavenue-auth`)
- Auto-logout on 401 responses

#### Route Guards
- **GuestRoute:** Redirects authenticated users away from login/register
- **ProtectedRoute:** Redirects unauthenticated users to login
- **AdminRoute:** Redirects non-admin users to home

#### User Roles
- `user`: Standard customer access
- `admin`: Full admin panel access

---

### 2.3 Admin Panel (`/admin/*`)

#### Admin Dashboard (`/admin`)
- Code-split lazy-loaded (heavy charts component)
- Analytics overview:
  - Total users, products, orders, categories
  - Users per day (line chart)
  - Orders per day (line chart)
  - Products per category (pie chart)
  - Total revenue (processing/shipped/delivered orders)
  - Revenue per day
  - Order status breakdown
  - Recent 5 orders

#### Product Management (`/admin/products`)
- Create product with image upload
- Edit product (partial update, replace image)
- Delete product (deletes Cloudinary image)
- Product fields: name, description, price, category, stock, image
- Category resolution by name or ID
- Paginated product table
- Search and sort capabilities

#### Category Management (`/admin/categories`)
- Create category with cover image upload
- Edit category (update name, icon, cover image)
- Delete category (blocked if products exist)
- Category icon selection (Lucide icon picker)
- Product count display per category

#### Order Management (`/admin/orders`)
- View all orders (admin only)
- Update order status (pending → processing → shipped → delivered → cancelled)
- Status filter buttons
- Search by order ID or customer name
- Order detail modal with items, address, payment reference
- Sorted by newest first

#### User Management (`/admin/users`)
- View all registered users
- Paginated user list
- Search by name or email
- Sort by name, email, or creation date
- Display user role

---

## 3. User Roles & Permissions

| Feature | Guest | User | Admin |
|---------|-------|------|-------|
| Browse products | ✅ | ✅ | ✅ |
| Browse categories | ✅ | ✅ | ✅ |
| View product details | ✅ | ✅ | ✅ |
| Write reviews | ❌ | ✅ (if purchased) | ✅ |
| Add to cart | ❌ | ✅ | ✅ |
| Wishlist | ❌ | ✅ | ✅ |
| Checkout | ❌ | ✅ | ❌ |
| View own orders | ❌ | ✅ | ✅ |
| View order detail | ❌ | ✅ (own) | ✅ (all) |
| Update order status | ❌ | ❌ | ✅ |
| Manage products | ❌ | ❌ | ✅ |
| Manage categories | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| View analytics | ❌ | ❌ | ✅ |

---

## 4. Business Rules

- **Free Shipping:** Orders ≥ ₹999 qualify for free shipping
- **Shipping Fee:** ₹99 for orders below ₹999
- **Stock Management:** Quantity cannot exceed available stock; stock decrements on successful payment verification
- **Review Eligibility:** Users can only review products they have purchased (non-cancelled orders)
- **One Review Per User Per Product:** Unique compound index enforces this
- **Category Deletion:** Blocked if category has associated products
- **OTP Validity:** 10 minutes from issuance
- **Rate Limiting:** 10 requests per 15 minutes on auth endpoints

---

## 5. Non-Functional Requirements

- **Performance:** Code-split admin panel for faster initial load
- **Responsiveness:** Mobile-first responsive design (2→3→4 column grids)
- **Theme:** Light/Dark mode with localStorage persistence
- **Offline-like UX:** Cart persisted in localStorage
- **Loading States:** Skeleton loaders for all data-fetching components
- **Error Handling:** User-friendly error messages via toast notifications
- **SEO:** Basic (SPA, no SSR implemented)
- **Accessibility:** ARIA labels on interactive elements, semantic HTML
