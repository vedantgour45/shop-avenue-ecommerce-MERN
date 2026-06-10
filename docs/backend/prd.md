# ShopAvenue - Backend Product Requirements Document

## 1. Project Overview

**Service Name:** ShopAvenue Backend API
**Type:** RESTful E-commerce API
**Framework:** Express.js v5.2.1
**Runtime:** Node.js
**Database:** MongoDB (Atlas - 3-node replica set)
**ORM/ODM:** Mongoose v9.6.3
**Authentication:** JWT (JSON Web Token)
**Email:** Nodemailer + Gmail SMTP
**File Storage:** Cloudinary CDN
**Payments:** Razorpay (Test Mode)

---

## 2. Core API Features

### 2.1 Authentication & User Management

#### Registration (`POST /api/auth/register`)
- Accepts: `name`, `email`, `password`
- Validates: Email uniqueness, required fields
- Hashes password with bcrypt (10 salt rounds)
- Creates user document with `role: "user"`, `verified: false`
- Generates 6-digit numeric OTP (valid 10 minutes)
- Sends OTP email via Gmail SMTP
- Returns: `_id`, `name`, `email`, `role`, `token` (JWT, 30-day expiry)

#### Email Verification (`POST /api/auth/verify`)
- Accepts: `email`, `otp`
- Validates: OTP matches, not expired
- Sets `verified: true`, clears OTP fields
- Returns: Success message

#### Login (`POST /api/auth/login`)
- Accepts: `email`, `password`
- Validates: User exists, password matches bcrypt hash
- Returns: `_id`, `name`, `email`, `role`, `token`

#### Logout (`POST /api/auth/logout`)
- No server-side session invalidation (JWT is stateless)
- Returns: Success message

#### Get Users (`GET /api/auth/users`)
- **Protected:** Requires auth + admin role
- Query params: `page`, `limit`, `search`, `sortBy`, `sortOrder`
- Returns: Paginated user list with total records

### 2.2 Product Management

#### Get Products (`GET /api/products`)
- **Public:** No auth required
- Query params: `page`, `limit`, `search`, `category`, `sortBy`, `sortOrder`
- Search: Case-insensitive regex on `name` and `description`
- Category filter: Accepts category ID or name string
- Sort fields: `name`, `price`, `rating`
- Returns: Products with pagination metadata, populated category name

#### Get Product (`GET /api/products/:id`)
- **Public**
- Returns: Single product by ID

#### Create Product (`POST /api/products`)
- **Protected:** Requires auth + admin
- Accepts: `name`, `description`, `price`, `category`, `stock` (form-data)
- Accepts: `image` file (multipart upload)
- Resolves category by ID or name
- Uploads image to Cloudinary (`shopavenue/products` folder)
- Returns: Created product with populated category

#### Update Product (`PUT /api/products/:id`)
- **Protected:** Requires auth + admin
- Accepts: Partial product fields (form-data)
- Accepts: `image` file (optional, replaces existing)
- Destroys old Cloudinary image if replaced
- Returns: Updated product

#### Delete Product (`DELETE /api/products/:id`)
- **Protected:** Requires auth + admin
- Destroys Cloudinary image
- Deletes product document
- Returns: Success message

### 2.3 Category Management

#### Get Categories (`GET /api/categories`)
- **Public**
- Uses MongoDB aggregation with `$lookup` to count products per category
- Returns: Categories with `productsCount`

#### Get Category (`GET /api/categories/:id`)
- **Public**
- Returns: Single category with `productsCount`

#### Create Category (`POST /api/categories`)
- **Protected:** Requires auth + admin
- Accepts: `name`, `icon` (Lucide icon name in kebab-case), `coverImage` file
- Validates: Name uniqueness
- Uploads cover to Cloudinary (`shopavenue/categories` folder)
- Returns: Created category

#### Update Category (`PUT /api/categories/:id`)
- **Protected:** Requires auth + admin
- Accepts: `name`, `icon`, `coverImage` file (optional)
- Replaces Cloudinary image if new file provided
- Returns: Updated category

#### Delete Category (`DELETE /api/categories/:id`)
- **Protected:** Requires auth + admin
- **Constraint:** Blocks deletion if category has associated products
- Destroys Cloudinary cover image
- Returns: Success message

### 2.4 Order Management

#### Place Order (`POST /api/orders`)
- **Protected:** Requires authenticated user
- Accepts: `items`, `totalAmount`, `address`, `paymentId`
- Creates order with `status: "pending"`
- Returns: Created order

#### Get My Orders (`GET /api/orders/my-orders`)
- **Protected:** Requires authenticated user
- Returns: All orders for the authenticated user

#### Get Order (`GET /api/orders/:id`)
- **Protected:** Requires auth
- Authorization: User can view own orders; admins can view all
- Returns: Single order with populated user and items

#### Get All Orders (`GET /api/orders`)
- **Protected:** Requires auth + admin
- Returns: All orders with populated user (name, email)

#### Update Order Status (`PUT /api/orders/:id/status`)
- **Protected:** Requires auth + admin
- Accepts: `status` (pending, processing, shipped, delivered, cancelled)
- Returns: Updated order

### 2.5 Payment Processing

#### Create Razorpay Order (`POST /api/payment/create-order`)
- **Public**
- Accepts: `amount` (in INR)
- Converts to paise (amount × 100)
- Creates Razorpay order with random receipt ID
- Returns: Razorpay order object

#### Verify Payment (`POST /api/payment/verify-payment`)
- **Public**
- Accepts: `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`
- Verifies HMAC-SHA256 signature
- On success:
  - Finds associated Order by `paymentId`
  - Decrements product stock (atomic update, guarded by `stock >= quantity`)
  - Updates order status to `"processing"`
  - Sends order confirmation email
- Returns: Success/failure response

### 2.6 Analytics (`GET /api/analytics`)
- **Protected:** Requires auth + admin
- Returns:
  - Total counts: users, products, orders, categories
  - Users per day (aggregation)
  - Orders per day (aggregation)
  - Products per category (aggregation with lookup)
  - Total revenue (from processing/shipped/delivered orders)
  - Revenue per day (aggregation)
  - Order status breakdown
  - Recent 5 orders

### 2.7 Wishlist Management

#### Get Wishlist (`GET /api/wishlist`)
- **Protected:** Requires authenticated user
- Returns: User's wishlist with populated product details

#### Add to Wishlist (`POST /api/wishlist/:productId`)
- **Protected:** Requires authenticated user
- Uses `$addToSet` to prevent duplicates
- Returns: Updated wishlist

#### Remove from Wishlist (`DELETE /api/wishlist/:productId`)
- **Protected:** Requires authenticated user
- Uses `$pull`
- Returns: Updated wishlist

### 2.8 Review Management

#### Get Product Reviews (`GET /api/products/:id/reviews`)
- **Public**
- Returns: Reviews sorted by newest, with user name and rating

#### Create/Update Review (`POST /api/products/:id/reviews`)
- **Protected:** Requires authenticated user
- **Constraint:** User must have purchased the product (non-cancelled order)
- Upsert: Creates new or updates existing review (unique per user-product)
- Syncs product rating and review count
- Returns: Created/updated review with new aggregates

#### Delete Review (`DELETE /api/products/:id/reviews`)
- **Protected:** Requires authenticated user
- Deletes own review only
- Recalculates product rating
- Returns: Success message

---

## 3. Security Features

### Authentication
- JWT tokens with 30-day expiry
- Bearer token in Authorization header
- Token verification middleware attaches `req.user`

### Authorization
- **protect middleware:** Blocks unverified users (403), invalid tokens (401)
- **admin middleware:** Blocks non-admin users (403)
- Order access control: Users can only view their own orders

### Rate Limiting
- **express-rate-limit:** 10 requests per 15 minutes per IP
- Applied to: `/register`, `/login`, `/verify`

### Password Security
- Bcrypt hashing with 10 salt rounds
- Never returns password in API responses
- Password excluded from user queries (`select("-password")`)

### Input Validation
- Mongoose schema constraints (required, unique, enum, min, max)
- ObjectId validation via `mongoose.Types.ObjectId.isValid()`
- Duplicate key error handling (code 11000)
- Inline conditional checks for required fields

---

## 4. Data Integrity Rules

### Business Constraints
1. **One review per user per product:** Compound unique index on `{ user, product }`
2. **Category deletion guard:** Cannot delete category with existing products
3. **Product category validation:** Pre-save hook validates category exists
4. **Stock decrement guard:** Only decrements if order status is "pending" (prevents double-decrement)
5. **Review purchase verification:** User must have non-cancelled order containing the product
6. **Unique email:** User email must be unique
7. **Unique category name:** Category name must be unique

---

## 5. Error Handling

### Standard Response Format
```json
{
  "success": true/false,
  "message": "Description",
  "data": { ... }  // optional
}
```

### HTTP Status Codes Used
| Code | Usage |
|------|-------|
| 200 | Successful GET, PUT, DELETE |
| 201 | Successful POST (creation) |
| 400 | Bad request, validation error, duplicate key |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (unverified user, non-admin, not order owner) |
| 404 | Resource not found |
| 500 | Internal server error |

### Error Scenarios Covered
- User already exists (400)
- Invalid credentials (401)
- Unverified email accessing protected route (403)
- Admin-only access denied (403)
- Resource not found (404)
- Duplicate review (400)
- Invalid category (400)
- Invalid payment signature (400)
- OTP expired (401)

---

## 6. Non-Functional Requirements

- **Scalability:** MongoDB Atlas replica set for read scaling
- **File Storage:** Cloudinary CDN for optimized image delivery
- **Email Delivery:** Gmail SMTP with HTML templates
- **CORS:** Open (all origins allowed in development)
- **Logging:** Console.error for debugging (no structured logging)
- **No HTTPS:** HTTP only (no TLS configured)
- **No Security Headers:** Helmet not implemented
