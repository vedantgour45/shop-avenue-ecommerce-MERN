# ShopAvenue - Frontend User Journey

## 1. Guest User Journey

### Journey A: Browsing Products (No Account Required)

**Entry Point:** Home page or direct link

```
1. User lands on HomePage (/)
   ↓
2. Views hero section with animated text and CTA buttons
   ↓
3. Scrolls to see features (Free Shipping, Secure Payment, etc.)
   ↓
4. Browses categories grid (Electronics, Clothing, Home & Garden, etc.)
   ↓
5. Views top-rated products in floating deck card layout
   ↓
6. Clicks "View All Products" → ProductListingPage (/products)
   ↓
7. Uses search bar to find specific products
   ↓
8. Applies category filter
   ↓
9. Sorts by price/rating
   ↓
10. Clicks on a product card → ProductDetailsPage (/products/:id)
   ↓
11. Views product details, images, price, stock
   ↓
12. Reads existing reviews
   ↓
13. [Optional] Clicks "Add to Cart" → Redirected to login
```

**Key Screens:** HomePage → ProductListingPage → ProductDetailsPage

---

### Journey B: Category Discovery

```
1. User clicks "Browse Categories" from home or navigates to /categories
   ↓
2. Views all categories with icons and product counts
   ↓
3. Clicks on a category → ProductListingPage with category filter applied
   ↓
4. Browses filtered products
```

**Key Screens:** CategoriesPage → ProductListingPage

---

## 2. Registered User Journey

### Journey C: Registration & Verification

```
1. User clicks "Sign Up" or navigates to /register
   ↓
2. Fills registration form (name, email, password)
   ↓
3. Submits form → Backend creates user, generates 6-digit OTP
   ↓
4. System sends OTP email via Gmail SMTP
   ↓
5. User redirected to /verify-otp
   ↓
6. Enters OTP in verification form
   ↓
7. System validates OTP (10-minute expiry check)
   ↓
8. User marked as verified → Auto-login with JWT token
   ↓
9. Token stored in Redux + localStorage
   ↓
10. Redirected to home page (now authenticated)
```

**Key Screens:** RegisterPage → VerifyOtpPage → HomePage

---

### Journey D: Shopping & Checkout

```
1. Authenticated user browses products
   ↓
2. Adds items to cart (quantity limited by stock)
   ↓
3. Cart icon shows item count badge
   ↓
4. Navigates to /cart
   ↓
5. Reviews cart items, updates quantities
   ↓
6. Sees shipping fee calculation (free if subtotal ≥ ₹999)
   ↓
7. Clicks "Proceed to Checkout" → /checkout
   ↓
8. Fills delivery address form (validated with Zod)
   ↓
9. Submits address → Razorpay modal opens
   ↓
10. Completes payment in Razorpay checkout
   ↓
11. System places order, verifies payment signature
   ↓
12. Stock decremented server-side
   ↓
13. Order confirmation email sent
   ↓
14. Cart cleared → Redirected to success state
   ↓
15. Option to view orders or continue shopping
```

**Key Screens:** ProductDetailsPage → CartPage → CheckoutPage → OrdersPage

---

### Journey E: Order Tracking

```
1. User navigates to /orders
   ↓
2. Views list of past orders with status badges
   ↓
3. Clicks on an order → /orders/:id
   ↓
4. Views order timeline (pending → processing → shipped → delivered)
   ↓
5. Reviews ordered items with images
   ↓
6. Checks delivery address
   ↓
7. [Optional] Clicks "Back to Orders" to return to list
```

**Key Screens:** OrdersPage → OrderDetailPage

---

### Journey F: Wishlist Management

```
1. User browses products
   ↓
2. Clicks heart icon on product → Added to wishlist
   ↓
3. Navigates to /wishlist
   ↓
4. Views all saved products in grid
   ↓
5. [Optional] Clicks heart again to remove from wishlist
   ↓
6. [Optional] Clicks product to view details, then adds to cart
```

**Key Screens:** ProductDetailsPage → WishlistPage

---

### Journey G: Writing Reviews

```
1. User purchases a product
   ↓
2. Order status becomes "processing" or later
   ↓
3. User navigates to product details page
   ↓
4. Reviews section shows "Write a Review" form
   ↓
5. User selects rating (1-5 stars) and writes comment
   ↓
6. Submits review → Saved to database
   ↓
7. Product rating updated automatically
   ↓
8. User can edit by submitting again (upsert)
   ↓
9. User can delete their review
```

**Key Screens:** ProductDetailsPage

---

### Journey H: Profile Management

```
1. User clicks profile icon in Navbar
   ↓
2. Navigates to /profile
   ↓
3. Views current name, email, role
   ↓
4. [Optional] Edits profile information
   ↓
5. Clicks "Logout" → Redux state cleared, localStorage cleared
   ↓
6. Redirected to home page (now guest)
```

**Key Screens:** ProfilePage

---

## 3. Admin User Journey

### Journey I: Admin Dashboard Overview

```
1. Admin logs in (role: 'admin')
   ↓
2. Navigates to /admin
   ↓
3. Views analytics dashboard:
   - Total counts (users, products, orders, categories)
   - Users per day chart
   - Orders per day chart
   - Products per category chart
   - Total revenue
   - Revenue per day
   - Order status breakdown
   - Recent 5 orders
```

**Key Screens:** AdminDashboard

---

### Journey J: Product Management

```
1. Admin navigates to /admin/products
   ↓
2. Views paginated product table with search
   ↓
3. Clicks "Add Product"
   ↓
4. Fills product form (name, description, price, category, stock)
   ↓
5. Uploads product image → Saved to Cloudinary
   ↓
6. Product appears in listing
   ↓
7. [Optional] Edits product → Can replace image
   ↓
8. [Optional] Deletes product → Image removed from Cloudinary
```

**Key Screens:** ProductManagement

---

### Journey K: Category Management

```
1. Admin navigates to /admin/categories
   ↓
2. Views all categories with product counts
   ↓
3. Clicks "Add Category"
   ↓
4. Enters category name
   ↓
5. Selects Lucide icon from icon picker
   ↓
6. Uploads cover image → Saved to Cloudinary
   ↓
7. Category created with product count = 0
   ↓
8. [Optional] Edits category → Can update icon/cover
   ↓
9. [Optional] Deletes category → Blocked if products exist
```

**Key Screens:** CategoryManagement

---

### Journey L: Order Fulfillment

```
1. Admin navigates to /admin/orders
   ↓
2. Views all orders in data table
   ↓
3. Filters by status (pending, processing, shipped, delivered, cancelled)
   ↓
4. Searches by order ID or customer name
   ↓
5. Clicks on order row → Order detail modal opens
   ↓
6. Views order items, customer info, delivery address
   ↓
7. Changes order status via dropdown
   ↓
8. Status update reflected in real-time
   ↓
9. Customer sees updated status in their order detail
```

**Key Screens:** OrderManagement

---

### Journey M: User Management

```
1. Admin navigates to /admin/users
   ↓
2. Views paginated user list
   ↓
3. Searches by name or email
   ↓
4. Sorts by name, email, or creation date
   ↓
5. Views user roles (user/admin)
```

**Key Screens:** UserManagement

---

## 4. Error & Edge Case Journeys

### Failed Payment
```
1. User initiates checkout
   ↓
2. Razorpay modal opens
   ↓
3. User cancels or payment fails
   ↓
4. Toast notification: "Payment failed/cancelled"
   ↓
5. User remains on checkout page
   ↓
6. Can retry payment
```

### Expired OTP
```
1. User requests OTP
   ↓
2. Waits > 10 minutes
   ↓
3. Enters OTP → Error: "OTP has expired"
   ↓
4. Must request new registration
```

### Insufficient Stock
```
1. User adds product to cart (qty: 5, stock: 5)
   ↓
2. Another user purchases remaining stock
   ↓
3. First user proceeds to checkout
   ↓
4. Backend rejects order (stock check fails)
   ↓
5. User sees error toast
```

### Unauthorized Access
```
1. Unauthenticated user tries /checkout
   ↓
2. ProtectedRoute redirects to /login
   ↓
3. After login, redirected back to /checkout
   ↓
4. Non-admin user tries /admin
   ↓
5. AdminRoute redirects to home
```

---

## 5. User Personas

### Persona 1: Casual Shopper (Guest → User)
- **Goal:** Find and purchase a product quickly
- **Path:** Home → Search → Product Details → Register → Checkout
- **Pain Points:** OTP verification step, address form length

### Persona 2: Browser/Bargain Hunter
- **Goal:** Browse categories, compare products, save for later
- **Path:** Categories → Product Grid → Wishlist
- **Pain Points:** Limited filtering options

### Persona 3: Repeat Customer
- **Goal:** Reorder or check order status
- **Path:** Login → Orders → Order Detail
- **Pain Points:** No reorder button, no order tracking beyond status

### Persona 4: Store Administrator
- **Goal:** Manage products, fulfill orders, monitor store
- **Path:** Admin Login → Dashboard → Order Management
- **Pain Points:** No bulk actions, no image bulk upload
