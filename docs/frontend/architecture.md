# ShopAvenue - Frontend Architecture Document

## 1. Technology Stack

### Core Frameworks & Libraries
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.6 | UI component library |
| React DOM | 19.2.6 | DOM rendering |
| React Router DOM | 7.17.0 | Client-side routing |
| Redux Toolkit | 2.12.0 | Global state management |
| React Redux | 9.3.0 | Redux bindings for React |
| TanStack React Query | 5.101.0 | Server state management & caching |
| Axios | 1.17.0 | HTTP client for API calls |

### Styling
| Technology | Version | Purpose |
|------------|---------|---------|
| Tailwind CSS | 4.3.0 | Utility-first CSS framework |
| @tailwindcss/vite | 4.3.0 | Vite plugin for Tailwind |
| tailwind-merge | 3.6.0 | Merge Tailwind classes intelligently |
| clsx | 2.1.1 | Conditional class name composition |
| class-variance-authority | 0.7.1 | Component variant management |
| framer-motion | 12.40.0 | Animation library (page transitions, parallax, hover effects) |

### Forms & Validation
| Technology | Version | Purpose |
|------------|---------|---------|
| React Hook Form | 7.77.0 | Form state management |
| @hookform/resolvers | 5.4.0 | Form validation resolvers |
| Zod | 4.4.3 | Schema validation (address form) |

### UI Components & Icons
| Technology | Version | Purpose |
|------------|---------|---------|
| lucide-react | 1.17.0 | Icon library (consistent icon set) |
| react-icons | 5.6.0 | Additional icon library (Si prefix for brand icons) |
| react-paginate | 8.3.0 | Pagination component |
| react-data-table-component | 8.3.0 | Data table for admin views |
| react-select | 5.10.2 | Advanced select/dropdown component |
| recharts | 3.8.1 | Charting library for admin analytics |
| Radix UI primitives | Various | Accessible component primitives (alert-dialog, avatar, dialog, dropdown-menu, label, progress, select, separator, slot, tabs, tooltip) |
| react-hot-toast | 2.6.0 | Toast notification system |

### Build & Development
| Technology | Version | Purpose |
|------------|---------|---------|
| Vite | 8.0.12 | Build tool and dev server |
| @vitejs/plugin-react | 6.0.1 | React support for Vite |
| ESLint | 10.3.0 | Linting |
| eslint-plugin-react-hooks | 7.1.1 | React Hooks rules |
| eslint-plugin-react-refresh | 0.5.2 | React Refresh (Fast Refresh) support |

---

## 2. Project Structure

```
client/
├── public/
│   ├── favicon.svg
│   └── favicon.png
├── src/
│   ├── main.jsx                    # Entry point - renders App with StrictMode
│   ├── App.jsx                     # Root component with routing & providers
│   ├── index.css                   # Global styles, CSS variables, animations
│   │
│   ├── api/                        # API layer
│   │   ├── axios.js                # Axios instance with interceptors
│   │   └── services.js             # API service functions
│   │
│   ├── assets/                     # Static assets
│   │   ├── bg-light.png
│   │   ├── bg-dark.png
│   │   ├── logo_light.png
│   │   └── logo_dark.png
│   │
│   ├── components/                 # Reusable components
│   │   ├── guards/
│   │   │   └── RouteGuards.jsx     # ProtectedRoute, AdminRoute, GuestRoute
│   │   ├── layout/
│   │   │   ├── Navbar.jsx          # Top navigation bar
│   │   │   └── Footer.jsx          # Page footer
│   │   ├── product/
│   │   │   ├── ProductCard.jsx     # Standard product card
│   │   │   └── FloatingDeckCard.jsx # Animated floating product card
│   │   ├── admin/
│   │   │   └── IconPicker.jsx      # Lucide icon selector for categories
│   │   └── ui/                     # Design system components
│   │       ├── Button.jsx          # CVA-powered button with variants
│   │       ├── Input.jsx           # Form input with validation states
│   │       ├── Select.jsx          # Select/Textarea component
│   │       ├── SelectMenu.jsx      # react-select wrapper
│   │       ├── Badge.jsx           # Status badges (OrderStatusBadge)
│   │       ├── Skeleton.jsx        # Loading skeletons (multiple variants)
│   │       ├── Modal.jsx           # Modal dialog (ConfirmModal)
│   │       ├── Paginate.jsx        # Pagination component
│   │       ├── Card.jsx            # Card container components
│   │       ├── DataTable.jsx       # react-data-table wrapper
│   │       ├── CategoryIcon.jsx    # Lucide icon renderer
│   │       └── Logo.jsx            # Logo components (light/dark)
│   │
│   ├── hooks/                      # Custom React hooks
│   │   ├── useAuth.js              # Auth state hook
│   │   ├── useQueries.js           # React Query hooks for all data fetching
│   │   └── useWishlist.js          # Wishlist management with optimistic updates
│   │
│   ├── layouts/                    # Page layout wrappers
│   │   ├── MainLayout.jsx          # Storefront layout (Navbar + content + Footer)
│   │   ├── AdminLayout.jsx         # Admin panel layout with sidebar navigation
│   │   └── AuthLayout.jsx          # Auth pages layout (centered card)
│   │
│   ├── lib/                        # Third-party integrations
│   │   └── categoryIcons.jsx       # Lucide icon mapping for categories
│   │
│   ├── pages/                      # Page components
│   │   ├── HomePage.jsx            # Landing page with hero, categories, products
│   │   ├── ProductListingPage.jsx  # Product catalog with filters
│   │   ├── ProductDetailsPage.jsx  # Single product view
│   │   ├── CategoriesPage.jsx      # All categories grid
│   │   ├── CartPage.jsx            # Shopping cart
│   │   ├── CheckoutPage.jsx        # Checkout with Razorpay
│   │   ├── OrdersPage.jsx          # User's order history
│   │   ├── OrderDetailPage.jsx     # Single order view with timeline
│   │   ├── ProfilePage.jsx         # User profile management
│   │   ├── WishlistPage.jsx        # User's wishlist
│   │   ├── LoginPage.jsx           # Login form
│   │   ├── RegisterPage.jsx        # Registration form
│   │   ├── VerifyOtpPage.jsx       # OTP verification
│   │   ├── NotFoundPage.jsx        # 404 page
│   │   └── admin/
│   │       ├── AdminDashboard.jsx  # Analytics dashboard with charts
│   │       ├── ProductManagement.jsx # CRUD for products
│   │       ├── CategoryManagement.jsx # CRUD for categories
│   │       ├── OrderManagement.jsx # Order management & status updates
│   │       └── UserManagement.jsx  # User management
│   │
│   ├── providers/                  # Context providers
│   │   ├── QueryProvider.jsx       # TanStack Query provider
│   │   └── ThemeProvider.jsx       # Dark/Light theme context
│   │
│   ├── store/                      # Redux store
│   │   ├── store.js                # Store configuration
│   │   └── slices/
│   │       ├── authSlice.js        # Authentication state
│   │       └── cartSlice.js        # Shopping cart state
│   │
│   └── utils/                      # Utility functions
│       └── index.js                # cn(), formatCurrency(), formatDate(), etc.
│
├── vite.config.js                  # Vite configuration
├── eslint.config.js                # ESLint flat config
├── package.json
├── .env
└── .env.example
```

---

## 3. State Management Architecture

### 3.1 Global State (Redux Toolkit)

**Store Structure:**
```javascript
{
  auth: {
    user: { _id, name, email, role } | null,
    token: string | null,
    isAuthenticated: boolean
  },
  cart: {
    items: [{ _id, name, price, imageUrl, quantity, stock, category }]
  }
}
```

**Persistence:**
- Auth state: `localStorage` key `shopavenue-auth`
- Cart state: `localStorage` key `shopavenue-cart`
- Theme state: `localStorage` key `shopavenue-theme`

**Redux Slice Responsibilities:**
- `authSlice`: Manages user session, token, login/logout, user updates
- `cartSlice`: Manages cart items with add, remove, update quantity, clear operations

### 3.2 Server State (TanStack React Query)

All server-fetched data is managed via React Query hooks in `src/hooks/useQueries.js`:

| Hook | Query Key | Purpose |
|------|-----------|---------|
| `useProducts(params)` | `['products', params]` | Fetch paginated/filtered/sorted products |
| `useProduct(id)` | `['product', id]` | Fetch single product details |
| `useCategories()` | `['categories']` | Fetch all categories (10min stale time) |
| `useMyOrders()` | `['my-orders']` | Fetch authenticated user's orders |
| `useOrder(id)` | `['order', id]` | Fetch single order details |
| `useAllOrders()` | `['all-orders']` | Fetch all orders (admin) |
| `useUsers(params)` | `['users', params]` | Fetch users (admin) |
| `useAnalytics()` | `['analytics']` | Fetch dashboard analytics (admin) |
| `useProductReviews(id)` | `['reviews', id]` | Fetch product reviews |

---

## 4. API Layer

### Axios Configuration (`src/api/axios.js`)
- **Base URL:** `/api` (proxied to `http://localhost:5000` in development)
- **Default Headers:** `Content-Type: application/json`
- **Request Interceptor:** Auto-attaches `Authorization: Bearer <token>` from Redux store
- **Response Interceptor:** Auto-dispatches `logout()` on 401 responses

### API Service Functions (`src/api/services.js`)

| Function | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| `loginUser(data)` | POST | `/auth/login` | User login |
| `registerUser(data)` | POST | `/auth/register` | User registration |
| `logoutUser()` | POST | `/auth/logout` | User logout |
| `verifyOtp(data)` | POST | `/auth/verify` | OTP verification |
| `getUsers(params)` | GET | `/auth/users` | List users (admin) |
| `getProducts(params)` | GET | `/products` | List products with filters |
| `getProductById(id)` | GET | `/products/:id` | Get single product |
| `createProduct(formData)` | POST | `/products` | Create product (multipart) |
| `updateProduct(id, formData)` | PUT | `/products/:id` | Update product (multipart) |
| `deleteProduct(id)` | DELETE | `/products/:id` | Delete product |
| `getCategories()` | GET | `/categories` | List categories |
| `getCategoryById(id)` | GET | `/categories/:id` | Get single category |
| `createCategory(formData)` | POST | `/categories` | Create category (multipart) |
| `updateCategory(id, formData)` | PUT | `/categories/:id` | Update category (multipart) |
| `deleteCategory(id)` | DELETE | `/categories/:id` | Delete category |
| `placeOrder(data)` | POST | `/orders` | Place new order |
| `getMyOrders()` | GET | `/orders/my-orders` | Get user's orders |
| `getOrderById(id)` | GET | `/orders/:id` | Get single order |
| `getAllOrders()` | GET | `/orders` | Get all orders (admin) |
| `updateOrderStatus(id, status)` | PUT | `/orders/:id/status` | Update order status |
| `createRazorpayOrder(amount)` | POST | `/payment/create-order` | Create Razorpay order |
| `verifyPayment(data)` | POST | `/payment/verify-payment` | Verify Razorpay payment |
| `getAnalytics()` | GET | `/analytics` | Get admin analytics |
| `getWishlist()` | GET | `/wishlist` | Get user wishlist |
| `addToWishlist(productId)` | POST | `/wishlist/:productId` | Add to wishlist |
| `removeFromWishlist(productId)` | DELETE | `/wishlist/:productId` | Remove from wishlist |
| `getProductReviews(productId)` | GET | `/products/:productId/reviews` | Get product reviews |
| `createReview(productId, data)` | POST | `/products/:productId/reviews` | Create/update review |
| `deleteReview(productId)` | DELETE | `/products/:productId/reviews` | Delete review |

---

## 5. Routing Architecture

### Route Definitions (`src/App.jsx`)

```
/                    → HomePage (MainLayout)
/login               → LoginPage (GuestRoute)
/register            → RegisterPage (GuestRoute)
/verify-otp          → VerifyOtpPage (no guard)
/products            → ProductListingPage (MainLayout)
/products/:id        → ProductDetailsPage (MainLayout)
/categories          → CategoriesPage (MainLayout)
/cart                → CartPage (MainLayout)
/wishlist            → WishlistPage (MainLayout)
/checkout            → CheckoutPage (ProtectedRoute)
/orders              → OrdersPage (ProtectedRoute)
/orders/:id          → OrderDetailPage (ProtectedRoute)
/profile             → ProfilePage (ProtectedRoute)
*                    → NotFoundPage (MainLayout)
/admin               → AdminLayout (AdminRoute)
  /admin/            → AdminDashboard
  /admin/products    → ProductManagement
  /admin/categories  → CategoryManagement
  /admin/orders      → OrderManagement
  /admin/users       → UserManagement
```

### Route Guard Implementation (`src/components/guards/RouteGuards.jsx`)

- **ProtectedRoute:** Checks `isAuthenticated` from Redux; redirects to `/login` if not authenticated
- **AdminRoute:** Checks `isAdmin` (user.role === 'admin'); redirects to `/` if not admin
- **GuestRoute:** Redirects to `/` if already authenticated

### Code Splitting
- Admin section is lazy-loaded via `React.lazy()` + `Suspense`
- Reduces initial bundle size since admin features are only needed by admins
- Suspense fallback: `<PageLoader />` (skeleton spinner)

---

## 6. Component Architecture

### Design System Pattern
The UI follows a component library pattern with:
- **CVA (Class Variance Authority):** For managing component variants (Button variants: primary, secondary, outline, ghost, destructive)
- **cn() utility:** Merges Tailwind classes using `clsx` + `tailwind-merge` to handle conditional classes safely
- **CSS Variables:** Design tokens defined via `@theme` in `index.css`:
  - `--bg-primary`, `--bg-secondary`, `--bg-card`
  - `--text-primary`, `--text-secondary`, `--text-muted`
  - `--accent`, `--accent-subtle`, `--on-accent`
  - `--border`, `--border-strong`

### Component Categories
1. **Layout Components:** Navbar, Footer, MainLayout, AdminLayout, AuthLayout
2. **UI Primitives:** Button, Input, Select, SelectMenu, Badge, Skeleton, Modal, Paginate, Card, DataTable, CategoryIcon, Logo
3. **Product Components:** ProductCard, FloatingDeckCard
4. **Page Components:** All route-level components in `src/pages/`
5. **Guard Components:** RouteGuards

---

## 7. Styling Architecture

### Tailwind CSS v4 Configuration
- **Plugin:** `@tailwindcss/vite` (Vite integration)
- **Custom Theme:** Defined via `@theme` directive in `index.css`
- **Path Alias:** `@` → `./src` (configured in `vite.config.js`)

### CSS Custom Properties (Design Tokens)
```css
@theme {
  --color-bg-primary: ...;
  --color-bg-secondary: ...;
  --color-bg-card: ...;
  --color-text-primary: ...;
  --color-text-secondary: ...;
  --color-text-muted: ...;
  --color-accent: #b07d1a;
  --color-accent-subtle: ...;
  --color-on-accent: ...;
  --color-border: ...;
  --color-border-strong: ...;
}
```

### Dark Mode
- CSS class-based (`.dark` on root/HTML element)
- Theme persisted in `localStorage` (`shopavenue-theme`)
- Context provider: `ThemeProvider` with `useTheme()` hook

### Animations
- **Page Transitions:** `page-enter` keyframe animation
- **Hero Parallax:** `framer-motion` `useScroll` + `useTransform`
- **Hover Effects:** `float-bob` animation on product cards
- **Skeleton Loading:** `skeleton` animation with shimmer effect
- **Background Effects:** `grain-overlay`, `hero-sky`, `auth-aurora`

---

## 8. Form Handling Strategy

### Library: React Hook Form + Zod

**Pattern:**
```jsx
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
  defaultValues: { ... }
});
```

**Usage:**
- **LoginPage:** Email + password validation
- **RegisterPage:** Name, email, password with confirmation
- **VerifyOtpPage:** Email + 6-digit OTP
- **CheckoutPage:** Full address schema (recipentName, recipentPhone, street, city, state, country, pinCode)
- **Admin Forms:** Product creation/editing, Category creation/editing

### Zod Schemas Used
- `addressSchema`: Address validation with regex for phone (10 digits) and PIN (6 digits)

---

## 9. Third-Party Integrations

### Razorpay Payment Gateway
- **Script Load:** Dynamic script injection from `https://checkout.razorpay.com/v1/checkout.js`
- **Public Key:** `VITE_RAZORPAY_KEY_ID` from environment variables
- **Flow:**
  1. Create Razorpay order on backend
  2. Open Razorpay checkout modal
  3. On payment success → Place order → Verify payment → Clear cart
  4. On payment failure → Show error toast

### Lucide Icons
- Used throughout for consistent iconography
- Admin category management includes an `IconPicker` component for selecting Lucide icons

---

## 10. Build & Development Configuration

### Vite Configuration (`vite.config.js`)
```javascript
{
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
}
```

### Environment Variables
| Variable | Purpose |
|----------|---------|
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key for checkout |

### Scripts
| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite` | Start development server |
| `build` | `vite build` | Production build |
| `lint` | `eslint .` | Run linter |
| `preview` | `vite preview` | Preview production build locally |
