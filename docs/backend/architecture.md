# ShopAvenue - Backend Architecture Document

## 1. Technology Stack

### Core Runtime & Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | (Latest LTS) | JavaScript runtime |
| Express.js | 5.2.1 | Web application framework |

### Database & ORM
| Technology | Version | Purpose |
|------------|---------|---------|
| MongoDB | (Atlas) | Primary database (3-node replica set) |
| Mongoose | 9.6.3 | MongoDB ODM (schema, validation, middleware) |

### Authentication & Security
| Technology | Version | Purpose |
|------------|---------|---------|
| jsonwebtoken | 9.0.3 | JWT token generation/verification |
| bcryptjs | 3.0.3 | Password hashing (10 salt rounds) |
| express-rate-limit | 8.5.2 | API rate limiting |

### File Upload & Storage
| Technology | Version | Purpose |
|------------|---------|---------|
| multer | 2.1.1 | Multipart form-data parsing |
| cloudinary | 2.10.0 | Image upload/storage CDN |

### Email
| Technology | Version | Purpose |
|------------|---------|---------|
| nodemailer | 8.0.10 | Email sending via SMTP |

### Payments
| Technology | Version | Purpose |
|------------|---------|---------|
| razorpay | 2.9.6 | Payment gateway SDK |

### Utilities & Configuration
| Technology | Version | Purpose |
|------------|---------|---------|
| cors | 2.8.6 | Cross-Origin Resource Sharing |
| dotenv | 17.4.2 | Environment variable loading |
| crypto | (built-in) | HMAC signature verification, random ID generation |

### Development
| Technology | Version | Purpose |
|------------|---------|---------|
| nodemon | 3.1.14 | Auto-restart during development |

---

## 2. Project Structure

```
server/
├── index.js                    # Entry point - Express app setup
├── package.json
├── package-lock.json
├── seed.js                     # Database seeder script
├── .env                        # Environment variables (NOT in version control)
├── .env.example                # Environment template
│
├── config/
│   ├── db.js                   # MongoDB connection via Mongoose
│   ├── cloudinary.js           # Cloudinary SDK configuration
│   └── razorpay.js             # Razorpay SDK configuration
│
├── controllers/
│   ├── authController.js       # Registration, login, OTP verification, user listing
│   ├── productController.js    # Product CRUD, image upload, category resolution
│   ├── categoryController.js   # Category CRUD, cover image, product count aggregation
│   ├── orderController.js      # Order placement, retrieval, status updates
│   ├── paymentController.js    # Razorpay order creation, payment verification
│   ├── analyticsController.js  # Dashboard analytics with aggregations
│   ├── wishlistController.js   # Wishlist management ($addToSet, $pull)
│   └── reviewController.js     # Review CRUD, purchase verification, rating sync
│
├── middlewares/
│   ├── authmiddleware.js       # JWT verification (protect), attaches req.user
│   └── adminMiddleware.js      # Admin role check
│
├── models/
│   ├── User.js                 # User schema (name, email, password, role, OTP, wishlist)
│   ├── Product.js              # Product schema (name, description, price, category, stock, image, rating)
│   ├── Category.js             # Category schema (name, icon, coverImage, products)
│   ├── Order.js                # Order schema (user, items, totalAmount, address, paymentId, status)
│   └── Review.js               # Review schema (user, product, name, rating, comment)
│
├── routes/
│   ├── authRoutes.js           # /api/auth routes with rate limiting
│   ├── productRoutes.js        # /api/products routes
│   ├── categoryRoutes.js       # /api/categories routes
│   ├── orderRoutes.js          # /api/orders routes
│   ├── paymentRoutes.js        # /api/payment routes
│   ├── analyticsRoutes.js      # /api/analytics routes
│   └── wishlistRoutes.js       # /api/wishlist routes
│
└── utils/
    └── sendEmail.js            # Nodemailer email utility
```

---

## 3. Entry Point & Middleware Stack

### Entry Point (`server/index.js`)

**Initialization Sequence:**
1. Load environment variables (`dotenv.config()`)
2. Connect to MongoDB (`connectDB()`)
3. Create Express app
4. Apply global middleware
5. Mount route prefixes
6. Start server on configured port (default: 5000)

### Global Middleware Stack

```javascript
app.use(cors());                           // CORS - allows all origins
app.use(express.json());                   // JSON body parser
app.use(express.urlencoded({ extended: true })); // URL-encoded body parser
```

### Mounted Route Prefixes

| Prefix | Module | Description |
|--------|--------|-------------|
| `/api/auth` | `authRoutes.js` | Authentication & user management |
| `/api/products` | `productRoutes.js` | Product CRUD + reviews |
| `/api/categories` | `categoryRoutes.js` | Category CRUD |
| `/api/orders` | `orderRoutes.js` | Order management |
| `/api/payment` | `paymentRoutes.js` | Razorpay integration |
| `/api/analytics` | `analyticsRoutes.js` | Admin analytics |
| `/api/wishlist` | `wishlistRoutes.js` | Wishlist management |

---

## 4. Database Architecture

### MongoDB Connection (`config/db.js`)
- **Provider:** MongoDB Atlas (cloud-hosted)
- **Replica Set:** 3-node cluster (`atlas-s24d1h-shard-0`)
- **SSL:** Enabled
- **Connection:** `mongoose.connect()` with retry logic
- **Exit on Failure:** Process exits if connection fails

### Mongoose Schema Design

#### User Schema (`models/User.js`)
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required),
  role: String (enum: ["user", "admin"], default: "user"),
  verified: Boolean (default: false),
  otp: String (optional),
  otpExpiresAt: Date (optional),
  wishlist: [ObjectId] (ref: "Product"),
  timestamps: true  // createdAt, updatedAt
}
```

#### Product Schema (`models/Product.js`)
```javascript
{
  name: String (required),
  description: String (required),
  price: Number (required),
  category: ObjectId (ref: "Category", required),
  stock: Number (required, default: 0),
  imageUrl: String (required),
  publicId: String (required, Cloudinary),
  rating: Number (default: 0),
  numReviews: Number (default: 0),
  timestamps: true
}
// Pre-save hook: Validates category exists
```

#### Category Schema (`models/Category.js`)
```javascript
{
  name: String (required, unique),
  icon: String (default: "", Lucide kebab-case),
  coverImage: String (default: ""),
  coverPublicId: String (default: "", Cloudinary),
  products: [ObjectId] (ref: "Product"),
  timestamps: true
}
```

#### Order Schema (`models/Order.js`)
```javascript
// Embedded: addressSchema
{
  recipentName: String (required),
  recipentPhone: String (required),
  street: String (required),
  city: String (required),
  state: String (required),
  country: String (required),
  pinCode: String (required)
}

// Main schema
{
  user: ObjectId (ref: "User"),
  items: [{
    productId: ObjectId (ref: "Product"),
    quantity: Number (required, min: 1),
    price: Number (required)
  }],
  totalAmount: Number (required),
  address: addressSchema (required),
  paymentId: String (optional),
  status: String (enum: ["pending","processing","shipped","delivered","cancelled"], default: "pending"),
  timestamps: true
}
```

#### Review Schema (`models/Review.js`)
```javascript
{
  user: ObjectId (ref: "User", required),
  product: ObjectId (ref: "Product", required),
  name: String (required, denormalized),
  rating: Number (required, min: 1, max: 5),
  comment: String (default: "", trim: true),
  timestamps: true
}
// Compound Unique Index: { user: 1, product: 1 }
```

---

## 5. Middleware Architecture

### Authentication Middleware (`middlewares/authmiddleware.js`)

**Function:** `protect(req, res, next)`

**Flow:**
1. Extract token from `Authorization: Bearer <token>` header
2. If no token → 401 Unauthorized
3. Verify token with `JWT_SECRET`
4. If invalid/expired → 401 Unauthorized
5. Find user by ID from token payload
6. Exclude password from query (`select("-password")`)
7. If user not found → 401 Unauthorized
8. If user not verified → 403 Forbidden ("Please verify your email")
9. Attach user to `req.user`
10. Call `next()`

### Admin Middleware (`middlewares/adminMiddleware.js`)

**Function:** `admin(req, res, next)`

**Flow:**
1. Check `req.user.role === "admin"`
2. If not → 403 Forbidden ("Not authorized as admin")
3. Call `next()`

### Rate Limiting (`routes/authRoutes.js`)

**Configuration:**
```javascript
{
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 10,                    // 10 requests per IP
  message: "Too many requests..."
}
```
**Applied to:** `/register`, `/login`, `/verify`

### File Upload Middleware (Multer)

**Configuration:**
- Disk storage: `{ dest: "uploads/" }`
- Product routes: `upload.single("image")`
- Category routes: `upload.single("coverImage")`

**Flow:**
1. Multer saves file to local `uploads/` directory
2. Controller uploads to Cloudinary
3. Controller deletes local file via `fs.unlinkSync()`

---

## 6. Controller Architecture

### Auth Controller (`controllers/authController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `registerUser` | POST | None | Creates user, hashes password, generates OTP, sends email |
| `loginUser` | POST | None | Validates credentials, returns JWT |
| `verifyOtp` | POST | None | Verifies OTP, marks user verified |
| `logoutUser` | POST | None | Returns success (no server-side invalidation) |
| `getUsers` | GET | protect + admin | Paginated, searchable, sortable user list |

**Key Logic:**
- `generateToken(id)`: Creates JWT with 30-day expiry
- OTP: 6-digit random integer, 10-minute expiry
- Password: bcrypt with 10 salt rounds

### Product Controller (`controllers/productController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `getProducts` | GET | None | Paginated, searchable, filterable, sortable |
| `getProductById` | GET | None | Find by ID with population |
| `createProduct` | POST | protect + admin | Upload image, resolve category, save |
| `updateProduct` | PUT | protect + admin | Partial update, replace image if provided |
| `deleteProduct` | DELETE | protect + admin | Delete product + Cloudinary image |

**Helper Function:**
- `resolveCategoryId(categoryInput)`: Resolves category by ObjectId or name string

### Category Controller (`controllers/categoryController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `getCategories` | GET | None | Aggregation with product count |
| `getCategoryById` | GET | None | Aggregation with product count |
| `createCategory` | POST | protect + admin | Upload cover image, validate uniqueness |
| `updateCategory` | PUT | protect + admin | Replace cover image if provided |
| `deleteCategory` | DELETE | protect + admin | Block if products exist, destroy image |

### Order Controller (`controllers/orderController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `placeOrder` | POST | protect | Create order linked to user |
| `getOrderById` | GET | protect | Authorization check (owner or admin) |
| `getAllOrders` | GET | protect + admin | All orders with populated user |
| `getMyOrders` | GET | protect | User's own orders |
| `updateOrderStatus` | PUT | protect + admin | Update order status |

### Payment Controller (`controllers/paymentController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `createOrder` | POST | None | Create Razorpay order (amount in paise) |
| `verifyPayment` | POST | None | Verify signature, decrement stock, send email |

**Key Logic:**
- Amount conversion: `INR → paise` (× 100)
- Signature verification: HMAC-SHA256 with `RAZORPAY_KEY_SECRET`
- Stock decrement: Atomic `updateOne` with `$inc: { stock: -quantity }`
- Guard: Only decrements if `order.status === "pending"`

### Analytics Controller (`controllers/analyticsController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `getAnalytics` | GET | protect + admin | Comprehensive dashboard data |

**Aggregations:**
- Users per day: `$group` by date
- Orders per day: `$group` by date
- Products per category: `$group` + `$lookup`
- Total revenue: `$match` + `$group` (processing/shipped/delivered only)
- Revenue per day: `$match` + `$group` by date
- Order status breakdown: `$group` by status
- Recent orders: `find().sort().limit(5)`

### Wishlist Controller (`controllers/wishlistController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `getWishlist` | GET | protect | Populated wishlist products |
| `addToWishlist` | POST | protect | `$addToSet` (prevents duplicates) |
| `removeFromWishlist` | DELETE | protect | `$pull` |

### Review Controller (`controllers/reviewController.js`)

| Function | HTTP | Auth | Description |
|----------|------|------|-------------|
| `getProductReviews` | GET | None | Public, sorted by newest |
| `createReview` | POST | protect | Upsert, requires purchase, syncs rating |
| `deleteReview` | DELETE | protect | Deletes own review, syncs rating |

**Helper Function:**
- `syncProductRating(productId)`: Aggregates reviews, calculates average, updates Product

---

## 7. External Integrations

### Cloudinary (`config/cloudinary.js`)
- **Purpose:** Image upload and CDN delivery
- **Folders:**
  - Products: `shopavenue/products`
  - Categories: `shopavenue/categories`
- **Lifecycle:** Upload → Store URL + publicId in DB → Delete local file → On update/delete, destroy old Cloudinary image

### Razorpay (`config/razorpay.js`)
- **Purpose:** Payment processing
- **Currency:** INR
- **Environment:** Test mode (`rzp_test_*` keys)
- **Flow:** Create order → Client pays → Verify signature → Fulfill order

### Nodemailer (`utils/sendEmail.js`)
- **Purpose:** Transactional emails
- **SMTP:** Gmail (`smtp.gmail.com:587`)
- **From:** `"ShopAvenue"<EMAIL_USER>`
- **Email Types:**
  1. Registration OTP (HTML template with 6-digit OTP box)
  2. Order confirmation (HTML template with order summary + delivery address)
- **Error Handling:** Logs failure, does not throw (best-effort)

---

## 8. API Route Map

```
POST   /api/auth/register          → registerUser         (rate limited)
POST   /api/auth/login             → loginUser            (rate limited)
POST   /api/auth/logout            → logoutUser
GET    /api/auth/users             → getUsers             (protect + admin)
POST   /api/auth/verify            → verifyOtp            (rate limited)

GET    /api/products               → getProducts
POST   /api/products               → createProduct        (protect + admin, upload)
GET    /api/products/:id           → getProductById
PUT    /api/products/:id           → updateProduct        (protect + admin, upload)
DELETE /api/products/:id           → deleteProduct        (protect + admin)
GET    /api/products/:id/reviews   → getProductReviews
POST   /api/products/:id/reviews   → createReview         (protect)
DELETE /api/products/:id/reviews   → deleteReview         (protect)

GET    /api/categories             → getCategories
POST   /api/categories             → createCategory       (protect + admin, upload)
GET    /api/categories/:id         → getCategoryById
PUT    /api/categories/:id         → updateCategory       (protect + admin, upload)
DELETE /api/categories/:id         → deleteCategory       (protect + admin)

POST   /api/orders                 → placeOrder           (protect)
GET    /api/orders                 → getAllOrders         (protect + admin)
GET    /api/orders/my-orders       → getMyOrders          (protect)
GET    /api/orders/:id             → getOrderById         (protect)
PUT    /api/orders/:id/status      → updateOrderStatus    (protect + admin)

POST   /api/payment/create-order   → createOrder
POST   /api/payment/verify-payment → verifyPayment

GET    /api/analytics              → getAnalytics         (protect + admin)

GET    /api/wishlist               → getWishlist          (protect)
POST   /api/wishlist/:productId    → addToWishlist        (protect)
DELETE /api/wishlist/:productId    → removeFromWishlist   (protect)
```

---

## 9. Data Model Relationships

```
User ──┬── has many → Order
       │
       ├── has many → Review
       │
       └── has many → Wishlist (Product refs)

Product ─┬── belongs to → Category
         │
         ├── has many → Review
         │
         └── has many → Order (via items.productId)

Category ─┬── has many → Product
          │
          └── has coverImage (Cloudinary)

Order ──┬── belongs to → User
        │
        └── has many → items (embedded, refs Product)

Review ──┬── belongs to → User
         │
         └── belongs to → Product
```

---

## 10. Environment Variables

| Variable | Purpose | Required |
|----------|---------|----------|
| `PORT` | Server port (default: 5000) | No |
| `MONGODB_URI` | MongoDB Atlas connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `EMAIL_USER` | Gmail sender address | Yes |
| `EMAIL_PASS` | Gmail app password | Yes |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |
| `RAZORPAY_KEY_ID` | Razorpay key ID | Yes |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret | Yes |

**Note:** `dotenv` is loaded redundantly in `index.js`, `config/cloudinary.js`, `config/razorpay.js`, and `utils/sendEmail.js`.

---

## 11. Seeding (`seed.js`)

**Script:** `npm run seed`

**Seeds:**
- 2 Users: `admin@shopavenue.com` (admin), `john@example.com` (user) — password: `password123`
- 3 Categories: Electronics, Clothing, Home & Garden
- 4 Products: Wireless Headphones, Smartphone 5G, Cotton T-Shirt, Ceramic Coffee Mug
- 2 Orders: 1 delivered (headphones + t-shirt), 1 processing (smartphone)

---

## 12. Known Limitations

1. **No Central Error Handler:** Each controller handles errors individually
2. **No Structured Logging:** Uses `console.error` for debugging
3. **CORS Open:** Allows all origins (`*`)
4. **No HTTPS:** HTTP only
5. **No Security Headers:** Helmet not implemented
6. **Redundant dotenv:** Loaded in multiple files
7. **No Server-Side Session Invalidation:** JWT is stateless, logout only clears client-side token
8. **No Input Sanitization:** No express-validator or similar
9. **No API Versioning:** Single version under `/api`
10. **No Request Logging:** No Morgan or similar
