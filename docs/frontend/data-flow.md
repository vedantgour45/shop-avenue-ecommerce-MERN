# ShopAvenue - Frontend Data Flow

## 1. Authentication Data Flow

### Registration Flow

```
┌─────────────────┐     POST /api/auth/register      ┌─────────────┐
│   Client        │ ───────────────────────────────→ │   Server    │
│                 │                                  │             │
│ 1. User         │                                  │ 1. Validate │
│    fills        │                                  │    input    │
│    form         │                                  │ 2. Hash     │
│                 │                                  │    password │
│                 │                                  │ 3. Create   │
│                 │                                  │    user     │
│                 │                                  │ 4. Generate │
│                 │                                  │    OTP      │
│                 │                                  │ 5. Send OTP │
│                 │ ←─────────────────────────────── │    email    │
│                 │   { success, user, token }       │             │
│ 2. Store        │                                  │             │
│    token        │                                  │             │
│    in           │                                  │             │
│    Redux        │                                  │             │
│    +            │                                  │             │
│    localStorage │                                  │             │
└─────────────────┘                                  └─────────────┘
       ↓
┌─────────────────┐     POST /api/auth/verify        ┌─────────────┐
│   Client        │ ───────────────────────────────→ │   Server    │
│                 │   { email, otp }                 │             │
│                 │                                  │ 1. Find user│
│                 │                                  │ 2. Verify   │
│                 │                                  │    OTP      │
│                 │                                  │ 3. Mark     │
│                 │ ←─────────────────────────────── │    verified │
│                 │   { success, message }           │             │
│ 3. Auto-        │                                  │             │
│    login        │                                  │             │
│    complete     │                                  │             │
└─────────────────┘                                  └─────────────┘
```

### Login Flow

```
┌─────────────────┐     POST /api/auth/login         ┌─────────────┐
│   Client        │ ───────────────────────────────→ │   Server    │
│                 │   { email, password }            │             │
│                 │                                  │ 1. Find user│
│                 │                                  │ 2. Compare  │
│                 │                                  │    password │
│                 │ ←─────────────────────────────── │             │
│                 │   { success, user, token }       │             │
│ 1. Dispatch     │                                  │             │
│    set          │                                  │             │
│    creds        │                                  │             │
│ 2. Store        │                                  │             │
│    in           │                                  │             │
│    Redux        │                                  │             │
│    +            │                                  │             │
│    localStorage │                                  │             │
└─────────────────┘                                  └─────────────┘
       ↓
┌─────────────┐                                  ┌─────────────┐
│   Client    │    Every API request             │   Server    │
│             │ ───────────────────────────────→ │             │
│ Axios       │   Authorization: Bearer <token>  │   Verify    │
│ interceptor │                                  │   JWT       │
│ attaches    │                                  │             │
│ token       │                                  │             │
└─────────────┘                                  └─────────────┘
       ↓
┌─────────────┐    401 Response                  ┌─────────────┐
│   Client    │ ←─────────────────────────────── │   Server    │
│             │                                  │             │
│ Interceptor │                                  │             │
│ auto-       │                                  │             │
│ logout      │                                  │             │
└─────────────┘                                  └─────────────┘
```

---

## 2. Product Browsing Data Flow

### Product Listing Flow

```
┌─────────────┐     GET /api/products            ┌─────────────┐
│   Client    │ ───────────────────────────────→ │   Server    │
│             │   ?page=1&limit=10&              │             │
│ useProducts │   search=...&category=...&       │ 1. Build    │
│ hook        │   sortBy=...&sortOrder=...       │    filter   │
│ (React      │                                  │ 2. Paginate │
│  Query)     │                                  │ 3. Sort     │
│             │ ←─────────────────────────────── │ 4. Populate │
│             │   { success, data, pagination,   │    category │
│             │     sorting, filters }           │             │
│             │                                  │             │
│ 1. Cache    │                                  │             │
│    result   │                                  │             │
│ 2. Re-render│                                  │             │
│    UI       │                                  │             │
└─────────────┘                                  └─────────────┘
```

### Product Detail Flow

```
┌─────────────┐     GET /api/products/:id        ┌─────────────┐
│   Client    │ ───────────────────────────────→ │   Server    │
│             │                                  │             │
│ useProduct  │                                  │ 1. Find by  │
│ hook        │                                  │    ID       │
│             │ ←─────────────────────────────── │             │
│             │   { success, data }              │             │
│             │                                  │             │
│ 1. Cache    │                                  │             │
│    product  │                                  │             │
│ 2. Fetch    │                                  │             │
│    reviews  │                                  │             │
│    in       │                                  │             │
│    parallel │                                  │             │
└─────────────┘                                  └─────────────┘
```

---

## 3. Cart Data Flow

### Add to Cart Flow

```
┌────────────────┐                                  ┌─────────────┐
│   Client       │                                  │   Server    │
│                │                                  │             │
│ 1. User        │                                  │             │
│    clicks      │                                  │             │
│    "Add to     │                                  │             │
│    Cart"       │                                  │             │
│                │                                  │             │
│ 2. Dispatch    │                                  │             │
│    addToCart   │                                  │             │
│    action      │                                  │             │
│                │                                  │             │
│ 3. Redux       │                                  │             │
│    reducer     │                                  │             │
│    updates     │                                  │             │
│    state       │                                  │             │
│                │                                  │             │
│ 4. Persist     │                                  │             │
│    to          │                                  │             │
│    localStorage│                                  │             │
│                │                                  │             │
│ 5. UI          │                                  │             │
│    re-renders  │                                  │             │
│    with new    │                                  │             │
│    cart count  │                                  │             │
└────────────────┘                                  └─────────────┘
```

### Cart State Transitions

```
Action: addToCart(product)
  ├─ Product exists in cart?
  │   ├─ YES: increment quantity (capped at stock)
  │   └─ NO: add new item with quantity: 1
  └─ Persist to localStorage

Action: removeFromCart(productId)
  └─ Filter out item from items array
     └─ Persist to localStorage

Action: updateQuantity({ id, quantity })
  ├─ quantity <= 0? → remove item
  └─ ELSE → update quantity
     └─ Persist to localStorage

Action: clearCart()
  └─ items = []
     └─ Remove localStorage key
```

---

## 4. Checkout & Payment Data Flow

### Checkout Flow

```
┌─────────────┐     POST /api/payment/          ┌─────────────┐
│   Client    │     create-order                │   Server    │
│             │ ───────────────────────────────→│             │
│ 1. User     │   { amount: grandTotal }        │ 1. Convert  │
│    submits  │                                 │    to paise │
│    address  │                                 │ 2. Create   │
│             │ ←───────────────────────────────│    Razorpay │
│             │   { success, data: razorpayOrder│    order    │
│             │     { id, amount, currency } }  │             │
│             │                                 │             │
│ 2. Razorpay │                                 │             │
│    modal    │                                 │             │
│    opens    │                                 │             │
│             │                                 │             │
│ 3. User     │                                 │             │
│    pays     │                                 │             │
│             │                                 │             │
│ 4. Razorpay │                                 │             │
│    returns  │                                 │             │
│    payment  │                                 │             │
│    details  │                                 │             │
└─────────────┘                                 └─────────────┘
       ↓
┌─────────────┐     POST /api/orders            ┌─────────────┐
│   Client    │ ───────────────────────────────→│   Server    │
│             │   { items, totalAmount,         │             │
│             │     address, paymentId }        │ 1. Create   │
│             │                                 │    Order    │
│             │ ←───────────────────────────────│    (status: │
│             │   { success, order }            │    pending) │
│             │                                 │             │
└─────────────┘                                 └─────────────┘
       ↓
┌────────────────┐     POST /api/payment/          ┌────────────────┐
│   Client       │     verify-payment              │   Server       │
│                │ ───────────────────────────────→│                │
│                │   { razorpay_order_id,          │ 1. Verify      │
│                │     razorpay_payment_id,        │    HMAC        │
│                │     razorpay_signature }        │    signature   │
│                │                                 │ 2. Find        │
│                │                                 │    order       │
│                │ ←───────────────────────────────│ 3. Decrement   │
│                │   { success, message }          │    stock       │
│                │                                 │ 4. Update      │
│                │                                 │    status      │
│                │                                 │    to          │
│                │                                 │    "processing"│
│                │                                 │ 5. Send        │
│                │                                 │    email       │
│                │                                 │ 6. Populate    │
│                │                                 │    order       │
│                │                                 │                │
│ 5. Clear       │                                 │                │
│    cart        │                                 │                │
│ 6. Invalidate  │                                 │                │
│    queries     │                                 │                │
│ 7. Show        │                                 │                │
│    success     │                                 │                │
└────────────────┘                                 └────────────────┘
```

---

## 5. Review Data Flow

### Create Review Flow

```
┌─────────────────┐     POST /api/products/:id/      ┌─────────────┐
│   Client        │     reviews                      │   Server    │
│                 │ ───────────────────────────────→ │             │
│ 1. User         │   { rating, comment }            │ 1. Verify   │
│    submits      │                                  │    purchase │
│    review       │                                  │ 2. Upsert   │
│                 │                                  │    review   │
│                 │ ←─────────────────────────────── │ 3. Sync     │
│                 │   { success, data: review,       │    product  │
│                 │     rating, numReviews }         │    rating   │
│                 │                                  │             │
│ 2. Invalidate   │                                  │             │
│    reviews      │                                  │             │
│    query        │                                  │             │
│ 3. Update       │                                  │             │
│    UI           │                                  │             │
└─────────────────┘                                  └─────────────┘
```

---

## 6. Wishlist Data Flow

### Server-Synced Wishlist

```
┌──────────────┐     GET /api/wishlist            ┌─────────────┐
│   Client     │ ───────────────────────────────→ │   Server    │
│              │   (with auth token)              │             │
│ useWishlist  │                                  │ 1. Find user│
│ hook         │                                  │ 2. Populate │
│              │ ←─────────────────────────────── │    wishlist │
│              │   { success, data: [products] }  │    products │
│              │                                  │             │
│ 1. Cache     │                                  │             │
│    wishlist  │                                  │             │
│ 2. Optimistic│                                  │             │
│    updates   │                                  │             │
│    on add/   │                                  │             │
│    remove    │                                  │             │
└──────────────┘                                  └─────────────┘

addToWishlist(productId):
  1. Optimistically add to local cache
  2. POST /api/wishlist/:productId
  3. On success → invalidate wishlist query
  4. On error → rollback optimistic update

removeFromWishlist(productId):
  1. Optimistically remove from local cache
  2. DELETE /api/wishlist/:productId
  3. On success → invalidate wishlist query
  4. On error → rollback optimistic update
```

---

## 7. Admin Data Flow

### Analytics Data Flow

```
┌───────────────┐     GET /api/analytics           ┌─────────────┐
│   Client      │ ───────────────────────────────→ │   Server    │
│               │   (with admin auth token)        │             │
│ AdminDashboard│                                  │ 1. Count    │
│               │                                  │    totals   │
│ useAnalytics  │                                  │ 2. Aggregate│
│ hook          │                                  │    users    │
│               │ ←─────────────────────────────── │    per day  │
│               │   { success, data: {             │ 3. Aggregate│
│               │     totalUsers, totalProducts,   │    orders   │
│               │     totalOrders,                 │    per day  │
│               │     totalCategories,             │ 4. Aggregate│
│               │     usersPerDay,                 │    revenue  │
│               │     ordersPerDay,                │ 5. Revenue  │
│               │     productsPerCategory,         │    per day  │
│               │     totalRevenue,                │ 6. Status   │
│               │     revenuePerDay,               │    breakdown│
│               │     orderStatusBreakdown,        │ 7. Recent   │
│               │     recentOrders }               │    orders   │
│               │                                  │             │
│ 1. Recharts   │                                  │             │
│    renders    │                                  │             │
│    charts     │                                  │             │
└──────────────┘                                   └─────────────┘
```

### Order Status Update Flow

```
┌───────────────┐     PUT /api/orders/:id/status   ┌─────────────┐
│   Client      │ ───────────────────────────────→ │   Server    │
│               │   { status: "shipped" }          │             │
│ useMutation   │                                  │ 1. Find     │
│ (React        │                                  │    order    │
│  Query)       │ ←─────────────────────────────── │ 2. Update   │
│               │   { success, order }             │    status   │
│               │                                  │             │
│ 1. Invalidate │                                  │             │
│    all-       │                                  │             │
│    orders     │                                  │             │
│    query      │                                  │             │
│ 2. Invalidate │                                  │             │
│    analytics  │                                  │             │
│    query      │                                  │             │
│ 3. Show       │                                  │             │
│    success    │                                  │             │
│    toast      │                                  │             │
└───────────────┘                                  └─────────────┘
```

---

## 8. Theme & UI State Flow

### Theme Toggle Flow

```
┌─────────────┐                                  ┌─────────────┐
│   Client    │                                  │   Browser   │
│             │                                  │             │
│ 1. User     │                                  │             │
│    toggles  │                                  │             │
│    theme    │                                  │             │
│             │                                  │             │
│ 2. Theme    │                                  │             │
│    Provider │                                  │             │
│    updates  │                                  │             │
│    state    │                                  │             │
│             │                                  │             │
│ 3. Persist  │                                  │             │
│    to       │                                  │             │
│    localStorage │                              │             │
│             │                                  │             │
│ 4. CSS      │                                  │             │
│    classes  │                                  │             │
│    applied  │                                  │             │
│    (.dark)  │                                  │             │
└─────────────┘                                  └─────────────┘
```

---

## 9. Search & Filter Data Flow

### Product Search Flow

```
┌─────────────┐     GET /api/products           ┌─────────────┐
│   Client    │ ───────────────────────────────→ │   Server    │
│             │   ?search=wireless&             │             │
│ Product     │   category=...&                 │ 1. Build    │
│ Listing     │   sortBy=price&                │    $or      │
│ Page        │   sortOrder=asc&               │    filter   │
│             │   page=1&limit=10              │    (name +  │
│             │                                  │    desc)    │
│             │ ←─────────────────────────────── │ 2. Apply    │
│             │   { success, data, pagination,  │    category │
│             │     sorting, filters }          │    filter   │
│             │                                  │ 3. Sort     │
│             │                                  │ 4. Paginate │
│             │                                  │             │
│ 1. React    │                                  │             │
│    Query    │                                  │             │
│    caches   │                                  │             │
│    result   │                                  │             │
│    keyed by │                                  │             │
│    params   │                                  │             │
│             │                                  │             │
│ 2. URL      │                                  │             │
│    query    │                                  │             │
│    params   │                                  │             │
│    sync     │                                  │             │
└─────────────┘                                  └─────────────┘
```

---

## 10. File Upload Data Flow

### Product Image Upload Flow

```
┌─────────────┐     POST /api/products          ┌─────────────┐
│   Client    │     (multipart/form-data)       │   Server    │
│             │ ───────────────────────────────→ │             │
│ 1. Admin    │   FormData:                     │             │
│    selects  │   - name, description, price,   │             │
│    image    │     category, stock            │             │
│             │   - image: File                 │             │
│             │                                  │             │
│             │                                  │ 1. Multer   │
│             │                                  │    saves to │
│             │                                  │    uploads/ │
│             │                                  │             │
│             │                                  │ 2. Cloudinary│
│             │                                  │    uploads  │
│             │                                  │    image    │
│             │                                  │             │
│             │                                  │ 3. Delete   │
│             │                                  │    local    │
│             │                                  │    file     │
│             │                                  │             │
│             │ ←─────────────────────────────── │ 4. Save     │
│             │   { success, data: product }    │    product  │
│             │                                  │             │
│ 2. Query    │                                  │             │
│    client   │                                  │             │
│    invalidates│                                │             │
│    products │                                  │             │
└─────────────┘                                  └─────────────┘
```

---

## 11. Error Propagation Flow

```
┌─────────────┐     API Error                   ┌─────────────┐
│   Client    │ ←─────────────────────────────── │   Server    │
│             │   { success: false,             │             │
│             │     message: "..." }            │             │
│             │                                  │             │
│ 1. Axios    │                                  │             │
│    catches  │                                  │             │
│    error    │                                  │             │
│             │                                  │             │
│ 2. React    │                                  │             │
│    Query    │                                  │             │
│    sets     │                                  │             │
│    error    │                                  │             │
│    state    │                                  │             │
│             │                                  │             │
│ 3. Component│                                  │             │
│    displays │                                  │             │
│    error    │                                  │             │
│    message  │                                  │             │
│    via toast│                                  │             │
│             │                                  │             │
│ 4. Special  │                                  │             │
│    case:    │                                  │             │
│    401 →    │                                  │             │
│    auto-    │                                  │             │
│    logout   │                                  │             │
└─────────────┘                                  └─────────────┘
```
