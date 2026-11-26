# ShopEase – Full-Stack E-Commerce Web Application

**ShopEase** is a modern, responsive, full-stack e-commerce web platform engineered for a college capstone and internship portfolio demonstration. The system features a distinct separation of concerns between a dynamic single-page React frontend, a high-performance Python FastAPI backend, and an ACID-compliant SQLite relational database managed through SQLAlchemy ORM.

---

## 1. Fixed Technology Stack

| Layer | Technology | Role in ShopEase |
|---|---|---|
| **Frontend Framework** | **React.js (v18.3)** | Single Page Application (SPA), state management, dynamic routing |
| **Styling & UI** | **Vanilla CSS & Lucide Icons** | Professional custom styling, responsive layouts, UI icons |
| **Backend Framework** | **Python (v3.10+) / FastAPI** | High-speed asynchronous REST API endpoints, input validation |
| **ORM** | **SQLAlchemy (v2.0)** | Object-Relational Mapping, relational models, database transactions |
| **Database** | **SQLite3** | Zero-configuration serverless relational database (`shopease.db`) |
| **Authentication & Security** | **JWT & Bcrypt** | Cryptographic password hashing and JSON Web Token authorization |

---

## 2. Key Features

### A. Customer Features
1. **Interactive Homepage:**
   - Hero banner with calls-to-action.
   - Shop by category cards with visual imagery.
   - Featured products and popular arrivals grids.
   - Value propositions (Free delivery, secure ordering, easy tracking, 24/7 support).
2. **User Authentication:**
   - Customer account registration with client/server validation, password confirmation, and duplicate email prevention.
   - Secure customer login returning a signed JWT bearer token.
   - Pre-configured demo login helper (`customer@shopease.com` / `customer123`).
3. **Product Catalog & Search:**
   - Filter by categories: *Electronics*, *Beauty & Personal Care*, *Home Decor*, *Books & Stationery*, *Accessories*.
   - Live search by product title and description keywords.
   - Sorting by newest arrivals, price (low-to-high), and price (high-to-low).
   - In-stock availability toggle filter.
4. **Product Details:**
   - High-resolution imagery with automated fallback handlers.
   - Stock indicators (In Stock, Low Stock Warning, Out of Stock).
   - Quantity selector with inventory ceiling protection.
   - Add to cart with visual confirmation.
5. **Shopping Cart:**
   - Real-time quantity adjustments (increment/decrement).
   - Stock limit validation (cannot add more than available inventory).
   - Remove item and clear cart functionality.
   - Cart item count badge in the navigation bar.
6. **Simulated Checkout & Order Placement:**
   - Collects customer full name, contact phone number, and delivery address.
   - Instant stock verification and atomic inventory deduction.
   - Order summary and financial total calculation.
   - Clear-cart upon successful order submission.
7. **My Orders:**
   - Order history with tracking IDs, date timestamps, and full breakdown of items.
   - Dynamic status badges: `Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`.

### B. Administrator Features
1. **Role-Based Access Control (RBAC):**
   - Protected admin routes accessible only to users with `role: "admin"`.
   - Automatic 403 Forbidden enforcement on backend API endpoints.
   - Dedicated Admin Login portal with one-click demo credentials (`admin@shopease.com` / `admin123`).
2. **Admin Dashboard:**
   - High-level KPIs: Total Products, Registered Customers, Total Orders, Total Revenue.
   - 5 most recent customer orders table.
3. **Product Inventory Management:**
   - Add new products with categories, pricing, stock, description, and images.
   - Edit existing product information.
   - Quick inline stock adjustments.
   - Delete products from the database with confirmation.
4. **Customer Order Management:**
   - View all customer orders across the platform.
   - Filter orders by status (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`).
   - Live status updater dropdown that immediately updates database and customer views.
   - Inspect customer shipping addresses and item lists.

---

## 3. Project Directory Structure

```text
ShopEase/
├── start_shopease.bat           # 1-Click launcher for both Backend & Frontend (Windows)
├── README.md                    # Comprehensive documentation and viva presentation guide
│
├── backend/
│   ├── main.py                  # FastAPI application entry point, CORS, and route mounting
│   ├── database.py              # SQLite engine, session factory, Base declarative class
│   ├── models.py                # SQLAlchemy ORM models (User, Category, Product, CartItem, Order, OrderItem)
│   ├── schemas.py               # Pydantic schemas for data validation and API serialization
│   ├── auth.py                  # Bcrypt hashing, JWT generation, and RBAC authentication dependencies
│   ├── seed_data.py             # Database seeder (5 categories, 25 products, admin & customer accounts)
│   ├── shopease.db              # SQLite relational database file
│   ├── requirements.txt         # Python backend package dependencies
│   ├── test_live.py             # Comprehensive 12-suite end-to-end integration test
│   ├── run.bat                  # Dedicated backend startup script
│   └── routes/
│       ├── __init__.py
│       ├── auth_routes.py       # /api/auth (register, login, me)
│       ├── product_routes.py    # /api/products (categories, listing, search, details)
│       ├── cart_routes.py       # /api/cart (get, add, update quantity, remove, clear)
│       ├── order_routes.py      # /api/orders (checkout, customer order history)
│       └── admin_routes.py      # /api/admin (dashboard stats, product CRUD, order status updates)
│
└── frontend/
    ├── package.json             # NPM package scripts and dependencies
    ├── vite.config.js           # Vite development server configuration (Port 3000)
    ├── index.html               # Main HTML template with Google Fonts integration
    ├── run.bat                  # Dedicated frontend startup script
    └── src/
        ├── main.jsx             # React entry point, mounts BrowserRouter and Contexts
        ├── App.jsx              # Main router and layout coordinator
        ├── App.css              # Custom styling for pages and components
        ├── index.css            # Global CSS variables, reset, badges, and utility classes
        ├── services/
        │   └── api.js           # Centralized HTTP client communicating with FastAPI
        ├── context/
        │   ├── AuthContext.jsx  # Manages login state, JWT token, user roles, and logout
        │   └── CartContext.jsx  # Manages cart items, totals, count, and notifications
        ├── components/
        │   ├── Navbar.jsx       # Header with logo, search bar, cart badge, and user dropdown
        │   ├── Footer.jsx       # Footer with brand details, links, and capstone info
        │   ├── ProductCard.jsx  # Reusable card with image fallback, badges, and quick add
        │   ├── CategoryCard.jsx # Card for category visual browsing
        │   ├── SearchBar.jsx    # Search input with submit and clear
        │   ├── CartItem.jsx     # Cart item row with quantity increment/decrement
        │   ├── ProtectedRoute.jsx# Enforces customer and admin authorization gates
        │   └── Toast.jsx        # Notification alert popups
        └── pages/
            ├── Home.jsx         # Homepage with hero banner and curated sections
            ├── Products.jsx     # Catalog browsing with category filter, search, and sorting
            ├── ProductDetails.jsx# Detailed product view with inventory counters
            ├── Cart.jsx         # Shopping cart review and cost summary
            ├── Checkout.jsx     # Delivery details input and order placement
            ├── MyOrders.jsx     # Customer order history and status tracking
            ├── Login.jsx        # Customer login form
            ├── Register.jsx     # Customer registration form
            ├── AdminLogin.jsx   # Administrator login portal
            └── admin/
                ├── AdminDashboard.jsx # KPI stats, quick actions, and recent orders
                ├── ManageProducts.jsx # Product CRUD table and modal editor
                └── ManageOrders.jsx   # Order management table and status selector
```

---

## 4. Default Demonstration Accounts

The database automatically seeds two default accounts on its initial startup:

| Account Type | Email Address | Password | Role / Access Level |
|---|---|---|---|
| **Administrator** | `admin@shopease.com` | `admin123` | Full access to `/admin` dashboard, product CRUD, and order status updates |
| **Customer** | `customer@shopease.com` | `customer123` | Storefront browsing, cart management, checkout, and order history |

> *Note: Both login screens include convenient "Quick Demo Account" buttons that pre-fill these credentials with a single click.*

---

## 5. Setup & Running Instructions

### Prerequisites
- **Python 3.10+** (Tested on Python 3.13)
- **Node.js (v18+)** and **npm**

---

### Option A: 1-Click Launch (Recommended for Windows)
Double-click the file `start_shopease.bat` in the root `ShopEase/` directory.  
This will automatically launch:
1. The **FastAPI backend** on `http://127.0.0.1:8000`
2. The **React frontend** on `http://localhost:3000`

---

### Option B: Manual Launch (Terminal)

#### 1. Backend Setup & Run
Open a terminal in `d:\ShopEase\backend`:
```powershell
# 1. Install dependencies (if not already installed)
pip install -r requirements.txt

# 2. Run the FastAPI development server
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- The backend will start at: `http://127.0.0.1:8000`
- Interactive Swagger API Documentation: `http://127.0.0.1:8000/docs`
- Redoc Documentation: `http://127.0.0.1:8000/redoc`

#### 2. Frontend Setup & Run
Open a second terminal in `d:\ShopEase\frontend`:
```powershell
# 1. Install dependencies (if not already installed)
npm install

# 2. Run the Vite development server
npm run dev
```
- The frontend will start at: `http://localhost:3000`

---

## 6. How the System Works (For Capstone Viva & Review)

This section explains the core architecture in simple terms to help during project demonstrations:

### 1. Database Architecture & Relationships (`models.py`)
- **`User` Table**: Stores customer and administrator records. Passwords are never saved in plain text; they are hashed using **Bcrypt** with dynamic salts. The `role` column (`customer` vs `admin`) determines what the user can do.
- **`Category` Table**: Represents the 5 distinct product collections (*Electronics, Beauty & Personal Care, Home Decor, Books & Stationery, Accessories*).
- **`Product` Table**: Each product belongs to a Category via a foreign key (`category_id`). Stores product price, description, image link, and available `stock_quantity`.
- **`CartItem` Table**: Connects a specific user to a product and tracks requested quantity. This allows carts to persist in the database.
- **`Order` and `OrderItem` Tables**: When an order is placed, a master `Order` row is created with shipping details and the grand total. Individual snapshot rows are saved in `OrderItem` containing the product name, purchase price at that moment, and quantity. Even if the product price changes in the future, past order records remain financially accurate.

### 2. Authentication & Security Flow (`auth.py`)
1. When a user registers or logs in, the backend verifies their email and password using `bcrypt.checkpw()`.
2. On successful authentication, FastAPI generates a signed **JSON Web Token (JWT)** using the HMAC-SHA256 algorithm. The token contains the user ID and role.
3. The frontend stores this token in browser `localStorage`.
4. Subsequent requests to protected endpoints (e.g., placing orders or viewing admin stats) include this token in the HTTP `Authorization: Bearer <TOKEN>` header.
5. The `get_current_admin` dependency checks the token: if the role is not `admin`, it immediately rejects the request with an HTTP **403 Forbidden** status code.

### 3. Inventory & Checkout Integrity (`order_routes.py`)
When a customer clicks "Confirm & Place Order":
1. The backend inspects every item currently in their cart.
2. It verifies that `quantity <= product.stock_quantity`. If a product has insufficient stock, the transaction is rejected with an explanatory HTTP 400 error.
3. If stock is sufficient, the system creates the `Order` and `OrderItem` records, decrements each product's `stock_quantity`, and deletes the user's cart items in a single atomic database transaction.
4. If an admin later cancels the order (`status = "Cancelled"`), the backend automatically adds the stock quantities back into the available product inventory!

### 4. Frontend State & Architecture (`AuthContext.jsx` & `CartContext.jsx`)
- **`AuthContext`**: Provides application-wide user state (`user`, `token`, `isAdmin`, `isAuthenticated`). Automatically verifies active sessions on page refresh.
- **`CartContext`**: Synchronizes cart count and totals across all pages. Whenever a user adds an item, the cart icon in the navigation bar updates instantly.
- **`ProtectedRoute`**: Inspects user authentication and roles before rendering routes. Unauthorized customers attempting to open `/admin` are immediately intercepted and redirected to `/admin/login`.

---

## 7. Automated Test Suite Verification

ShopEase includes an automated end-to-end integration test (`backend/test_live.py`) covering 12 comprehensive test suites:
1. Root API health check
2. Category enumeration (all 5 categories verified)
3. Product catalog retrieval (25 products verified)
4. Category filtering and search functionality
5. Customer registration and duplicate email prevention
6. Customer login and JWT verification
7. Shopping cart add, quantity update, and stock ceiling checks
8. Checkout transaction and stock decrement verification
9. Customer order history tracking
10. Admin authentication and Role-Based Access Control (RBAC 403 enforcement)
11. Admin order status lifecycle update (`Pending` → `Confirmed` → `Shipped`)
12. Admin product CRUD (Create, Read, Update Stock, and Delete)

To execute the test suite:
```powershell
python -u backend/test_live.py
```
*Result: 12/12 test suites passing successfully.*

---

## 8. License & Academic Disclaimer

This project is created strictly for educational, capstone, and internship demonstration purposes. All brand names and sample product images are used under fair academic demonstration terms.
