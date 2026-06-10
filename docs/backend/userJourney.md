# ShopAvenue - Backend User Journey

## 1. System Actors

| Actor | Description | Authentication |
|-------|-------------|----------------|
| Guest | Unauthenticated browser | None |
| Customer | Registered, verified user | JWT (30-day token) |
| Admin | Registered user with `role: "admin"` | JWT (30-day token) |
| Razorpay | Payment gateway | API keys |
| Cloudinary | Image CDN | API keys |
| Gmail SMTP | Email service | App password |

---

## 2. Guest User API Journey

### Journey A: Browse Public Content

```
1. GET /api/products?page=1&limit=10
   → Server builds filter from query params
   → Returns paginated products with populated category

2. GET /api/products/:id
   → Server finds product by ID
   → Returns product details

3. GET /api/categories
   → Server runs aggregation with $lookup
   → Returns categories with productsCount

4. GET /api/products/:id/reviews
   → Server finds reviews for product
   → Returns reviews sorted by newest
```

**No authentication required for any of these endpoints.**

---

### Journey B: Registration & Verification

```
1. POST /api/auth/register
   Body: { name, email, password }
   → Server checks email uniqueness
   → Hashes password (bcrypt, 10 rounds)
   → Creates user (role: "user", verified: false)
   → Generates 6-digit OTP (10-min expiry)
   → Sends HTML email via Gmail SMTP
   → Returns { _id, name, email, role, token }

2. POST /api/auth/verify
   Body: { email, otp }
   → Server finds user by email
   → Validates OTP matches
   → Validates OTP not expired
   → Sets verified: true, clears OTP fields
   → Returns { success, message }

3. POST /api/auth/login
   Body: { email, password }
   → Server finds user
   → Compares password with bcrypt
   → Returns { _id, name, email, role, token }
```

**Rate limited:** 10 requests per 15 minutes per IP.

---

## 3. Customer API Journey

### Journey C: Shopping Flow

```
1. POST /api/wishlist/:productId
   Headers: Authorization: Bearer <token>
   → Server verifies JWT
   → Checks user is verified
   → $addToSet wishlist (prevents duplicates)
   → Returns updated wishlist

2. GET /api/wishlist
   → Server populates wishlist products
   → Returns products with category names

3. POST /api/orders
   Body: { items, totalAmount, address, paymentId }
   → Server creates order (status: "pending")
   → Returns created order

4. GET /api/orders/my-orders
   → Server finds all orders for user
   → Returns order list

5. GET /api/orders/:id
   → Server finds order
   → Authorization: user owns order OR is admin
   → Returns order with populated data

6. POST /api/products/:id/reviews
   Body: { rating, comment }
   → Server verifies purchase (Order exists with user + product, status != cancelled)
   → Upserts review (unique per user-product)
   → Syncs product rating
   → Returns review + aggregates
```

---

### Journey D: Payment Flow

```
1. POST /api/payment/create-order
   Body: { amount }
   → Server converts to paise
   → Creates Razorpay order
   → Returns Razorpay order object

2. POST /api/payment/verify-payment
   Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
   → Server verifies HMAC-SHA256 signature
   → Finds Order by paymentId
   → If status === "pending":
     → Decrements stock atomically (Product.updateOne with $inc)
     → Sets status to "processing"
   → Populates order with user + product data
   → Sends HTML confirmation email via Nodemailer
   → Returns success response
```

---

## 4. Admin API Journey

### Journey E: Product Management

```
1. POST /api/products
   Headers: Authorization: Bearer <admin_token>
   Body: FormData { name, description, price, category, stock, image }
   → Middleware: protect (verify JWT) → admin (check role)
   → Multer saves file to uploads/
   → Cloudinary uploads image to shopavenue/products
   → Resolves category by ID or name
   → Creates product
   → Deletes local file
   → Returns created product

2. PUT /api/products/:id
   → Middleware: protect + admin
   → Finds existing product
   → If new image: destroys old Cloudinary image, uploads new
   → Updates product fields
   → Returns updated product

3. DELETE /api/products/:id
   → Middleware: protect + admin
   → Finds product
   → Destroys Cloudinary image
   → Deletes product document
   → Returns success message
```

---

### Journey F: Category Management

```
1. POST /api/categories
   → Middleware: protect + admin
   → Checks name uniqueness
   → Uploads cover image to Cloudinary
   → Creates category
   → Returns created category

2. PUT /api/categories/:id
   → Middleware: protect + admin
   → Updates name, icon
   → If new cover: destroys old, uploads new
   → Returns updated category

3. DELETE /api/categories/:id
   → Middleware: protect + admin
   → Counts products in category
   → If count > 0: returns 400 (cannot delete)
   → Destroys Cloudinary cover image
   → Deletes category
   → Returns success
```

---

### Journey G: Order Fulfillment

```
1. GET /api/orders
   → Middleware: protect + admin
   → Finds all orders, populates user (name, email)
   → Returns order list

2. PUT /api/orders/:id/status
   Body: { status: "shipped" }
   → Middleware: protect + admin
   → Finds order
   → Updates status
   → Returns updated order

3. GET /api/analytics
   → Multiple aggregations run:
     → Count documents (users, products, orders, categories)
     → Users per day ($group by date)
     → Orders per day ($group by date)
     → Products per category ($group + $lookup)
     → Revenue (match processing/shipped/delivered, $sum)
     → Revenue per day ($group by date)
     → Status breakdown ($group by status)
     → Recent 5 orders
   → Returns comprehensive analytics object
```

---

### Journey H: User Management

```
1. GET /api/auth/users
   → Middleware: protect + admin
   → Applies search filter (name/email regex)
   → Applies sort (name, email, createdAt)
   → Paginates (skip, limit)
   → Returns users with pagination metadata
```

---

## 5. Error Scenarios

### Scenario 1: Duplicate Registration
```
POST /api/auth/register with existing email
→ 400: "User already exists"
```

### Scenario 2: Invalid Login
```
POST /api/auth/login with wrong password
→ 401: "Invalid Credentials"
```

### Scenario 3: Expired OTP
```
POST /api/auth/verify with expired OTP
→ 401: "OTP has expired"
```

### Scenario 4: Unauthorized Access
```
GET /api/orders without token
→ 401: "Not authorized to access this route"

GET /api/analytics with user token (not admin)
→ 403: "Not authorized as admin"

GET /api/orders/:id for another user's order
→ 403: "You are not authorized to view this order"
```

### Scenario 5: Category Deletion Blocked
```
DELETE /api/categories/:id (with products)
→ 400: "Cannot delete category with existing products"
```

### Scenario 6: Stock Depletion
```
POST /api/payment/verify-payment
→ Product.updateOne with stock: { $gte: quantity }
→ If stock insufficient: no update (guards against negative stock)
→ Order status still updates to "processing" (stock check is separate)
```

### Scenario 7: Duplicate Review
```
POST /api/products/:id/reviews (second time)
→ 400: "You have already reviewed this product"
(handled by unique index on { user, product })
```

---

## 6. Email Journey

### Registration OTP Email

```
1. User registers
   ↓
2. Server generates OTP (random 6-digit)
   ↓
3. Server creates HTML email template
   ↓
4. Nodemailer connects to smtp.gmail.com:587
   ↓
5. Email sent with:
   - Subject: "Welcome to ShopAvenue"
   - From: "ShopAvenue"<EMAIL_USER>
   - Content: HTML with OTP display box, 10-minute expiry notice
   ↓
6. If email fails:
   → Console error logged
   → Registration still succeeds (user created with OTP)
```

### Order Confirmation Email

```
1. Payment verified successfully
   ↓
2. Server finds order, populates user + product data
   ↓
3. Server creates HTML email template with:
   - User name
   - Order items table (item, qty, price)
   - Total amount
   - Delivery address
   - "Processing" status notice
   ↓
4. Nodemailer sends email
   ↓
5. If email fails:
   → Console error logged
   → Payment verification still succeeds
```

---

## 7. Background Processing

### No Background Jobs
All processing is synchronous within request/response cycle:
- Image upload happens during product/category creation
- Email sending is async but awaited (best-effort)
- Stock decrement happens during payment verification
- Rating sync happens during review create/delete

### No Queues
No message queues, job schedulers, or background workers are implemented.

---

## 8. Admin Dashboard Data Pipeline

```
GET /api/analytics
   ↓
1. Count totals (4 parallel countDocuments)
   ↓
2. Users per day (aggregation pipeline)
   ↓
3. Orders per day (aggregation pipeline)
   ↓
4. Products per category (aggregation + $lookup)
   ↓
5. Total revenue (match + group)
   ↓
6. Revenue per day (match + group by date)
   ↓
7. Order status breakdown (group by status)
   ↓
8. Recent orders (find + sort + limit)
   ↓
9. Single JSON response with all data
```

**Performance Note:** All queries are sequential. For high-traffic scenarios, parallelization or caching (Redis) would improve response times.
