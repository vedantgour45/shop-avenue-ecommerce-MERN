# ShopAvenue - Backend Data Flow

## 1. Request Processing Pipeline

```
┌─────────────┐     HTTP Request               ┌─────────────┐
│   Client    │ ───────────────────────────────→ │   Express   │
│             │                                  │             │
│             │                                  │ 1. CORS     │
│             │                                  │ 2. Body     │
│             │                                  │    parsing  │
│             │                                  │ 3. URL      │
│             │                                  │    routing  │
│             │                                  │             │
│             │                                  │ 4. Route-   │
│             │                                  │    specific │
│             │                                  │    middleware│
│             │                                  │ (protect,   │
│             │                                  │  admin,     │
│             │                                  │  upload)    │
│             │                                  │             │
│             │                                  │ 5. Controller│
│             │                                  │    function │
│             │                                  │             │
│             │ ←─────────────────────────────── │ 6. Response │
│             │   JSON { success, data/message } │             │
└─────────────┘                                  └─────────────┘
```

---

## 2. Authentication Data Flow

### JWT Token Generation & Verification

```
┌─────────────┐                              ┌─────────────┐
│   Server    │                              │   JWT       │
│             │                              │             │
│ 1. User     │     jwt.sign({ id },        │             │
│    logs in  │     JWT_SECRET,             │             │
│             │     { expiresIn: "30d" })   │             │
│             │ ───────────────────────────→ │             │
│             │                              │             │
│ 2. Token    │                              │             │
│    returned │                              │             │
│    to       │                              │             │
│    client   │                              │             │
│             │                              │             │
│ 3. Client   │     Authorization: Bearer    │             │
│    sends    │     <token>                  │             │
│    token    │ ───────────────────────────→ │             │
│    in       │                              │             │
│    header   │                              │             │
│             │     jwt.verify(token,       │             │
│             │     JWT_SECRET)             │             │
│             │ ───────────────────────────→ │             │
│             │                              │             │
│ 4. Payload  │     { id: "user_id" }       │             │
│    extracted│ ←─────────────────────────── │             │
│             │                              │             │
│ 5. User     │     User.findById(id)       │             │
│    attached │     .select("-password")     │             │
│    to       │ ───────────────────────────→ │  Database   │
│    req.user │                              │             │
└─────────────┘                              └─────────────┘
```

### Rate Limiting Flow

```
┌─────────────┐     Request #1-10            ┌─────────────┐
│   Client    │ ─────────────────────────────→ │   Rate      │
│             │    within 15 min window      │   Limiter   │
│             │                                │             │
│             │ ←───────────────────────────── │   Allow     │
│             │   Pass through to route       │             │
│             │                                │             │
│             │     Request #11                │             │
│             │ ─────────────────────────────→ │             │
│             │                                │             │
│             │ ←───────────────────────────── │   Block     │
│             │   429 Too Many Requests       │             │
│             │   { success: false,           │             │
│             │     message: "..." }          │             │
└─────────────┘                                └─────────────┘
```

---

## 3. Product CRUD Data Flow

### Create Product Flow

```
┌─────────────┐     POST /api/products        ┌─────────────┐
│   Client    │     (multipart/form-data)     │   Server    │
│             │ ─────────────────────────────→ │             │
│             │   FormData:                   │             │
│             │   - name, description,        │             │
│             │     price, category, stock   │             │
│             │   - image: File               │             │
│             │                                │             │
│             │                                │ 1. Multer   │
│             │                                │    saves    │
│             │                                │    to       │
│             │                                │    uploads/ │
│             │                                │             │
│             │                                │ 2. Extract  │
│             │                                │    fields   │
│             │                                │    from     │
│             │                                │    req.body │
│             │                                │             │
│             │                                │ 3. Resolve  │
│             │                                │    category │
│             │                                │    ID       │
│             │                                │             │
│             │                                │ 4. Cloudinary│
│             │                                │    upload   │
│             │                                │    image    │
│             │                                │             │
│             │                                │ 5. fs.unlink│
│             │                                │    (delete  │
│             │                                │    local)   │
│             │                                │             │
│             │                                │ 6. Mongoose │
│             │                                │    create   │
│             │                                │    Product  │
│             │                                │             │
│             │                                │ 7. Pre-save │
│             │                                │    hook:    │
│             │                                │    validate │
│             │                                │    category │
│             │                                │             │
│             │ ←───────────────────────────── │ 8. Return   │
│             │   { success: true,            │   product   │
│             │     data: product }           │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐                                ┌─────────────┐
│   Client    │                                │  Cloudinary │
│             │   imageUrl:                   │             │
│             │   https://res.cloudinary.com/ │  Stores     │
│             │   .../shopavenue/products/    │   image     │
│             │   abc123.jpg                  │             │
└─────────────┘                                └─────────────┘
```

### Update Product Flow (with image replacement)

```
┌─────────────┐     PUT /api/products/:id     ┌─────────────┐
│   Client    │     (multipart/form-data)     │   Server    │
│             │ ─────────────────────────────→ │             │
│             │   FormData:                   │             │
│             │   - name, price, ...         │             │
│             │   - image: NEW File           │             │
│             │                                │             │
│             │                                │ 1. Find     │
│             │                                │    existing │
│             │                                │    product  │
│             │                                │             │
│             │                                │ 2. If new   │
│             │                                │    image:   │
│             │                                │    destroy  │
│             │                                │    old      │
│             │                                │    Cloudinary│
│             │                                │    image    │
│             │                                │             │
│             │                                │ 3. Upload   │
│             │                                │    new      │
│             │                                │    image    │
│             │                                │             │
│             │                                │ 4. Update   │
│             │                                │    product  │
│             │                                │    fields   │
│             │                                │             │
│             │ ←───────────────────────────── │ 5. Return   │
│             │   { success: true,            │   updated   │
│             │     data: product }           │   product   │
└─────────────┘                                └─────────────┘
```

---

## 4. Order & Payment Data Flow

### Order Placement Flow

```
┌─────────────┐     POST /api/orders          ┌─────────────┐
│   Client    │     (after payment)           │   Server    │
│             │ ─────────────────────────────→ │             │
│             │   Body:                       │             │
│             │   { items: [...],             │             │
│             │     totalAmount,              │             │
│             │     address: {...},           │             │
│             │     paymentId }               │             │
│             │                                │             │
│             │                                │ 1. Validate │
│             │                                │    required │
│             │                                │    fields   │
│             │                                │             │
│             │                                │ 2. Create   │
│             │                                │    Order    │
│             │                                │    (status: │
│             │                                │    "pending")│
│             │                                │             │
│             │ ←───────────────────────────── │ 3. Return   │
│             │   { success: true, order }    │   order     │
└─────────────┘                                └─────────────┘
```

### Payment Verification & Fulfillment Flow

```
┌─────────────┐     POST /api/payment/        ┌─────────────┐
│   Client    │     verify-payment            │   Server    │
│             │ ─────────────────────────────→ │             │
│             │   Body:                       │             │
│             │   { razorpay_order_id,        │             │
│             │     razorpay_payment_id,      │             │
│             │     razorpay_signature }      │             │
│             │                                │             │
│             │                                │ 1. Construct│
│             │                                │    body for │
│             │                                │    HMAC     │
│             │                                │             │
│             │                                │ 2. crypto   │
│             │                                │    .createHmac│
│             │                                │    ("sha256")│
│             │                                │             │
│             │                                │ 3. Compare  │
│             │                                │    signatures│
│             │                                │             │
│             │                                │ 4. If valid:│
│             │                                │    Find Order│
│             │                                │    by        │
│             │                                │    paymentId │
│             │                                │             │
│             │                                │ 5. If       │
│             │                                │    status   │
│             │                                │    ===      │
│             │                                │    "pending":│
│             │                                │             │
│             │                                │    ┌──────────────────┐
│             │                                │    │ For each item:   │
│             │                                │    │ Product.updateOne │
│             │                                │    │ { _id, stock:     │
│             │                                │    │   { $gte: qty } },│
│             │                                │    │ { $inc:           │
│             │                                │    │   { stock: -qty } │
│             │                                │    │ }                 │
│             │                                │    └──────────────────┘
│             │                                │             │
│             │                                │ 6. Update   │
│             │                                │    order    │
│             │                                │    status:  │
│             │                                │    "processing"│
│             │                                │             │
│             │                                │ 7. Populate │
│             │                                │    order    │
│             │                                │    (user,   │
│             │                                │     items)  │
│             │                                │             │
│             │                                │ 8. Send     │
│             │                                │    HTML     │
│             │                                │    email    │
│             │                                │             │
│             │ ←───────────────────────────── │ 9. Return   │
│             │   { success: true,             │   success   │
│             │     message: "..." }           │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐                                ┌─────────────┐
│   Customer  │     Receives email             │   Gmail     │
│             │     with order summary         │   SMTP      │
│             │     and delivery address       │             │
└─────────────┘                                └─────────────┘
```

---

## 5. Review Data Flow

### Create/Update Review Flow

```
┌─────────────┐     POST /api/products/:id/    ┌─────────────┐
│   Client    │     reviews                    │   Server    │
│             │ ──────────────────────────────→ │             │
│             │   Headers:                     │             │
│             │   Authorization: Bearer <token>│             │
│             │                                │             │
│             │   Body:                        │             │
│             │   { rating, comment }          │             │
│             │                                │             │
│             │                                │ 1. protect  │
│             │                                │    middleware│
│             │                                │    verifies │
│             │                                │    token    │
│             │                                │             │
│             │                                │ 2. Validate │
│             │                                │    product  │
│             │                                │    exists    │
│             │                                │             │
│             │                                │ 3. Check    │
│             │                                │    purchase:│
│             │                                │    Order     │
│             │                                │    .exists({ │
│             │                                │      user:   │
│             │                                │        req.  │
│             │                                │        user. │
│             │                                │        _id,  │
│             │                                │      items.  │
│             │                                │        product│
│             │                                │        Id: id│
│             │                                │    })        │
│             │                                │             │
│             │                                │ 4. Upsert   │
│             │                                │    Review:   │
│             │                                │    findOneAnd │
│             │                                │    Update({  │
│             │                                │      user,   │
│             │                                │      product │
│             │                                │    }, data,  │
│             │                                │    { upsert: │
│             │                                │      true }) │
│             │                                │             │
│             │                                │ 5. sync     │
│             │                                │    Product   │
│             │                                │    Rating:   │
│             │                                │    Review.   │
│             │                                │    aggregate │
│             │                                │    ($avg,    │
│             │                                │     $sum)    │
│             │                                │             │
│             │ ←───────────────────────────── │ 6. Return   │
│             │   { success: true,             │   review +  │
│             │     data: review,              │   new rating │
│             │     rating, numReviews }       │   + count   │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐                                ┌─────────────┐
│   Client    │     Updates UI                 │   Database  │
│             │     (new rating displayed)     │             │
│             │     (review added to list)     │             │
└─────────────┘                                └─────────────┘
```

---

## 6. Analytics Aggregation Data Flow

### Analytics Pipeline

```
┌─────────────┐     GET /api/analytics         ┌─────────────┐
│   Client    │ ──────────────────────────────→ │   Server    │
│             │   Headers:                     │             │
│             │   Authorization: Bearer <admin>│             │
│             │                                │             │
│             │                                │ 1. Count    │
│             │                                │    documents│
│             │                                │    (users,   │
│             │                                │     products,│
│             │                                │     orders,  │
│             │                                │     categories)│
│             │                                │             │
│             │                                │ 2. Aggregate│
│             │                                │    users    │
│             │                                │    per day: │
│             │                                │    $group   │
│             │                                │    by date  │
│             │                                │    ($dateToString)│
│             │                                │             │
│             │                                │ 3. Aggregate│
│             │                                │    orders   │
│             │                                │    per day  │
│             │                                │             │
│             │                                │ 4. Aggregate│
│             │                                │    products │
│             │                                │    per      │
│             │                                │    category │
│             │                                │    ($group  │
│             │                                │     + $lookup)│
│             │                                │             │
│             │                                │ 5. Revenue  │
│             │                                │    total:   │
│             │                                │    $match   │
│             │                                │    (status: │
│             │                                │     processing│
│             │                                │     shipped  │
│             │                                │     delivered)│
│             │                                │    $group   │
│             │                                │    ($sum)   │
│             │                                │             │
│             │                                │ 6. Revenue  │
│             │                                │    per day: │
│             │                                │    $match   │
│             │                                │    $group   │
│             │                                │    by date  │
│             │                                │             │
│             │                                │ 7. Status   │
│             │                                │    breakdown:│
│             │                                │    $group   │
│             │                                │    by status│
│             │                                │             │
│             │                                │ 8. Recent   │
│             │                                │    orders:  │
│             │                                │    find()   │
│             │                                │    .sort()  │
│             │                                │    .limit(5)│
│             │                                │             │
│             │ ←───────────────────────────── │ 9. Single   │
│             │   { success: true,             │   JSON      │
│             │     data: { totals,           │   response  │
│             │       usersPerDay,             │             │
│             │       ordersPerDay,            │             │
│             │       revenue, ... } }         │             │
└─────────────┘                                └─────────────┘
```

---

## 7. File Upload Data Flow

### Cloudinary Upload Lifecycle

```
┌─────────────┐     Multipart Upload           ┌─────────────┐
│   Client    │ ──────────────────────────────→ │   Multer    │
│             │   Content-Type:                │             │
│             │   multipart/form-data          │             │
│             │                                │             │
│             │                                │ 1. Receives │
│             │                                │    file     │
│             │                                │             │
│             │                                │ 2. Saves to │
│             │                                │    uploads/ │
│             │                                │             │
│             │                                │ 3. Attaches │
│             │                                │    to       │
│             │                                │    req.file │
│             │ ←───────────────────────────── │             │
│             │   (request continues to        │             │
│             │    controller)                 │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐     Upload to Cloudinary       ┌─────────────┐
│   Server    │ ──────────────────────────────→ │  Cloudinary │
│             │   cloudinary.uploader.         │             │
│             │   upload(req.file.path,        │             │
│             │   { folder: "shopavenue/..."})│             │
│             │                                │             │
│             │                                │ 1. Receives │
│             │                                │    file     │
│             │                                │             │
│             │                                │ 2. Stores   │
│             │                                │    on CDN   │
│             │                                │             │
│             │ ←───────────────────────────── │ 3. Returns  │
│             │   { secure_url, public_id }    │   upload    │
│             │                                │   result    │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐     Cleanup Local File          ┌─────────────┐
│   Server    │                                │   File      │
│             │   fs.unlinkSync(req.file.path) │   System    │
│             │                                │             │
│             │   Local file deleted           │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐     Store in Database           ┌─────────────┐
│   Server    │                                │  MongoDB    │
│             │   product.imageUrl =           │             │
│             │     uploadResult.secure_url    │             │
│             │   product.publicId =           │             │
│             │     uploadResult.public_id     │             │
│             │                                │             │
│             │   product.save()               │             │
│             │                                │             │
└─────────────┘                                └─────────────┘
```

### Image Replacement Flow

```
1. PUT /api/products/:id with new image
   ↓
2. Find existing product
   ↓
3. If product.publicId exists:
   → cloudinary.uploader.destroy(product.publicId)
   ↓
4. Upload new image
   ↓
5. Update product.imageUrl + product.publicId
   ↓
6. Save product
```

---

## 8. Category Aggregation Flow

### Get Categories with Product Count

```
┌─────────────┐     GET /api/categories         ┌─────────────┐
│   Client    │ ──────────────────────────────→ │   Server    │
│             │                                │             │
│             │                                │ 1. Category │
│             │                                │    .aggregate│
│             │                                │             │
│             │                                │ Stage 1:    │
│             │                                │ $lookup     │
│             │                                │ from:       │
│             │                                │ "products"  │
│             │                                │ localField: │
│             │                                │   "_id"     │
│             │                                │ foreignField:│
│             │                                │   "category"│
│             │                                │ as: "products"│
│             │                                │             │
│             │                                │ Stage 2:    │
│             │                                │ $addFields  │
│             │                                │ productsCount:│
│             │                                │   { $size:  │
│             │                                │     "$products"│
│             │                                │   }         │
│             │                                │             │
│             │                                │ Stage 3:    │
│             │                                │ $project    │
│             │                                │ products: 0 │
│             │                                │ (exclude    │
│             │                                │  full array)│
│             │                                │             │
│             │ ←───────────────────────────── │ 4. Return   │
│             │   { success: true,             │   categories│
│             │     data: [{ name, icon,      │   with count│
│             │       coverImage,              │             │
│             │       productsCount }] }       │             │
└─────────────┘                                └─────────────┘
```

---

## 9. Search & Filter Flow

### Product Search Pipeline

```
GET /api/products?search=wireless&category=electronics&sortBy=price&sortOrder=asc&page=1&limit=10

┌─────────────┐                                ┌─────────────┐
│   Query     │                                │   Server    │
│   Params    │                                │             │
│             │                                │ 1. Parse    │
│             │                                │    params   │
│             │                                │             │
│  search:    │                                │ 2. Build    │
│  "wireless" │                                │    filter:  │
│             │                                │    $or: [   │
│  category:  │                                │      { name:│
│  "electronics"│                             │        { $regex:│
│             │                                │          "wireless",│
│  sortBy:    │                                │          $options:│
│  "price"    │                                │            "i" } }│
│             │                                │      { desc:│
│  sortOrder: │                                │        { $regex:│
│  "asc"      │                                │          "wireless",│
│             │                                │          $options:│
│  page: 1    │                                │            "i" } }│
│             │                                │    ]        │
│  limit: 10  │                                │             │
│             │                                │ 3. Category │
│             │                                │    filter:  │
│             │                                │    resolve  │
│             │                                │    "electronics"│
│             │                                │    → ObjectId│
│             │                                │             │
│             │                                │ 4. Count    │
│             │                                │    total    │
│             │                                │    records  │
│             │                                │             │
│             │                                │ 5. Query:   │
│             │                                │    Product  │
│             │                                │    .find()  │
│             │                                │    .sort()  │
│             │                                │    .skip()  │
│             │                                │    .limit() │
│             │                                │    .populate│
│             │                                │             │
│             │ ←───────────────────────────── │ 6. Return   │
│             │                                │   paginated │
│             │                                │   results   │
└─────────────┘                                └─────────────┘
```

---

## 10. Email Notification Flow

### Registration OTP Email

```
┌─────────────┐     OTP Generation              ┌─────────────┐
│   Server    │                                │   crypto    │
│             │   crypto.randomInt(             │             │
│             │     100000, 999999)            │             │
│             │   .toString()                  │             │
│             │                                │             │
│             │   otpExpiresAt =               │             │
│             │     new Date(                  │             │
│             │       Date.now() +             │             │
│             │       10 * 60 * 1000           │             │
│             │     )                          │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐     Email Composition            ┌─────────────┐
│   Server    │                                │   Memory    │
│             │   HTML template with:          │             │
│             │   - ShopAvenue branding         │             │
│             │   - User name interpolation     │             │
│             │   - OTP in styled box           │             │
│             │   - 10-minute expiry notice     │             │
│             │   - Security tip                │             │
└─────────────┘                                └─────────────┘
       ↓
┌─────────────┐     SMTP Send                   ┌─────────────┐
│   Nodemailer │ ─────────────────────────────→ │   Gmail     │
│             │                                │   SMTP      │
│             │   { to: user.email,            │             │
│             │     from: "ShopAvenue"         │             │
│             │       <EMAIL_USER>,            │             │
│             │     subject: "Welcome...",     │             │
│             │     html: "..." }              │             │
│             │                                │             │
│             │ ←───────────────────────────── │             │
│             │   success/error                │             │
│             │                                │             │
│             │   Error caught, logged,        │             │
│             │   not thrown                   │             │
└─────────────┘                                └─────────────┘
```

---

## 11. Stock Management Flow

### Atomic Stock Decrement

```
POST /api/payment/verify-payment (successful)

┌─────────────┐                                ┌─────────────┐
│   Server    │                                │   MongoDB   │
│             │                                │             │
│             │   For each item in order:      │             │
│             │                                │             │
│             │   Product.updateOne(           │             │
│             │     { _id: item.productId,    │             │
│             │       stock: {                │             │
│             │         $gte: item.quantity    │             │
│             │       }                       │             │
│             │     },                        │             │
│             │     { $inc: {                 │             │
│             │       stock: -item.quantity    │             │
│             │     } }                       │             │
│             │   )                           │             │
│             │                                │             │
│             │                                │ 1. Find     │
│             │                                │    product  │
│             │                                │    where     │
│             │                                │    stock    │
│             │                                │    >= qty   │
│             │                                │             │
│             │                                │ 2. Atomically│
│             │                                │    decrement │
│             │                                │    stock    │
│             │                                │             │
│             │                                │ 3. If no    │
│             │                                │    match:   │
│             │                                │    no update │
│             │                                │    (stock   │
│             │                                │    insufficient)│
│             │                                │             │
│             │   Promise.all(items.map(...))  │             │
│             │                                │             │
│             │   Parallel execution           │             │
│             │   (all items at once)          │             │
└─────────────┘                                └─────────────┘
```

---

## 12. Seed Data Flow

```
node seed.js
   ↓
1. Connect to MongoDB
   ↓
2. Clear collections (Orders, Products, Categories, Users)
   ↓
3. Seed Users:
   - admin@shopavenue.com (role: "admin", password: "password123")
   - john@example.com (role: "user", password: "password123")
   ↓
4. Seed Categories:
   - Electronics (icon: "smartphone")
   - Clothing (icon: "shirt")
   - Home & Garden (icon: "home")
   ↓
5. Seed Products:
   - Wireless Headphones (Electronics, ₹2,999, stock: 50)
   - Smartphone 5G (Electronics, ₹15,999, stock: 30)
   - Cotton T-Shirt (Clothing, ₹499, stock: 100)
   - Ceramic Coffee Mug (Home & Garden, ₹299, stock: 200)
   ↓
6. Seed Orders:
   - Order 1 (delivered): Headphones + T-Shirt for john@example.com
   - Order 2 (processing): Smartphone for john@example.com
   ↓
7. Console: "Database seeded successfully!"
```
