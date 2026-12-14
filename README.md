# CRAVE — Smart Canteen Pre-Ordering System

CRAVE is a full-stack canteen pre-ordering and kitchen operations platform built with **React + Vite** on the frontend and **Node.js + Express + MongoDB** on the backend. Students can browse the live menu, place orders without mandatory account creation, track active orders by Roll Number, cancel orders before preparation begins, and use the built-in **CRAVE AI** assistant — while canteen staff and chefs manage menus and kitchen queues in real time.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, CSS design tokens, `oxlint` |
| **Backend** | Node.js, Express 5, Mongoose 9 (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Testing & Tooling** | `node --test` (server), `oxlint` & `vite build` (frontend) |

---

## Application Architecture

CRAVE follows a decoupled **Client–Server–Database** architecture with two role-separated frontend portals (`Student` and `Admin/Chef`) communicating with a layered Express REST API:

```text
+-----------------------------------------------------------------------+
|                    FRONTEND  (React 19 + Vite :5173)                  |
|                                                                       |
|  +-------------------------------+  +------------------------------+  |
|  | Student Portal (/student/*)   |  | Admin & Chef Portal (/admin) |  |
|  | - Menu & FoodCard (+ Cart)    |  | - Operations Dashboard       |  |
|  | - CartDrawer & Checkout       |  | - Menu Management            |  |
|  | - Roll-# Active Order Tracker |  | - Chef Kitchen Queue         |  |
|  | - Live OrderTracking (5s poll)|  |   (accepted -> preparing     |  |
|  | - Soft-Delete (pre-preparing) |  |    -> ready)                 |  |
|  | - Digital Pickup Pass         |  +--------------+---------------+  |
|  | - Floating & Page CRAVE AI    |                 |                  |
|  +---------------+---------------+                 |                  |
|                  |                                 |                  |
|                  +----------------+----------------+                  |
|                                   v                                   |
|          +--------------------------------------------------+         |
|          | Contexts & API Client (src/context, src/api)     |         |
|          | AuthContext | CartContext | ToastContext         |         |
|          | apiClient.js (fetch + Bearer JWT + err.status)   |         |
|          +------------------------+-------------------------+         |
+-----------------------------------|-----------------------------------+
                                    |
                          HTTP / JSON (REST API)
                                    |
                                    v
+-----------------------------------------------------------------------+
|                    BACKEND  (Express 5 + Node :5000)                  |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | Middleware: CORS | express.json | JWT Auth / Role Guard         |  |
|  +--------------------------------+--------------------------------+  |
|                                   v                                   |
|  +-----------------------------------------------------------------+  |
|  | Routes (/api/*): auth | menu | orders | payments | chatbot      |  |
|  +--------------------------------+--------------------------------+  |
|                                   v                                   |
|  +-----------------------------------------------------------------+  |
|  | Controllers: validation, roll-# ownership, status transitions   |  |
|  +----------------+-------------------------------+----------------+  |
|                   |                               |                   |
|                   v                               v                   |
|  +--------------------------------+  +-----------------------------+  |
|  | Services                       |  | Mongoose Models             |  |
|  | - orderNumber.service.js       |  | - User, MenuItem            |  |
|  | - chatbot.service.js           |  | - Order, Payment            |  |
|  +--------------------------------+  +--------------+--------------+  |
+-----------------------------------------------------|-----------------+
                                                      |
                                                Mongoose ODM
                                                      |
                                                      v
                                            +-------------------+
                                            |      MongoDB      |
                                            +-------------------+
```

### Architectural Layers
1. **Presentation & State (`frontend/src/`):**
   - **Portals:** `StudentLayout` (public guest-friendly ordering + bottom-right `FloatingAIAssistant`) and `AdminLayout` (guarded by `ProtectedRoute role="admin"`).
   - **State:** `CartContext` (tray state), `AuthContext` (JWT session in `localStorage`), and `ToastContext` (global notifications).
   - **API Boundary (`src/api/`):** `apiClient.js` centralizes `VITE_API_URL`, attaches `Authorization: Bearer <token>`, and normalizes HTTP errors with `err.status`.
2. **API & Middleware (`server/src/routes/`, `middleware/`):**
   - **Auth Boundary:** `authenticateToken` + `requireRole('admin')` protect staff/chef mutations; `optionalAuthToken` and Roll Number ownership checks enable frictionless guest ordering, tracking, and pre-`preparing` cancellation.
   - **Error Handling:** Centralized `notFound` and `errorHandler` middleware.
3. **Business Logic & Persistence (`controllers/`, `services/`, `models/`):**
   - **Services:** `orderNumber.service.js` generates unique order numbers; `chatbot.service.js` handles deterministic intent & entity extraction.
   - **Models:** Indexed Mongoose schemas (`Order` indexed on `student`, `status`, `createdAt`, and `{ 'customer.rollNumber': 1, status: 1 }`).

---

## Project Structure

```text
scp/
├── .gitignore                        # Root ignore rules (node_modules, .env, build/dist, logs)
├── README.md                         # Project documentation
├── frontend/                         # React + Vite client application
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── api/                      # HTTP client & domain API modules (auth, menu, orders, payments, chatbot)
│   │   ├── assets/                   # Images & SVG assets
│   │   ├── components/               # Reusable UI grouped by domain
│   │   │   ├── admin/                # AdminLayout, AdminTopBar, AdminSidebar, MenuItemFormModal, DeleteMenuDialog
│   │   │   ├── cart/                 # CartDrawer, MobileCartBar
│   │   │   ├── food/                 # FoodCard (with inline stepper + quick cart button), FoodDetailModal
│   │   │   ├── layout/               # StudentLayout, TopBar, Sidebar, FloatingAIAssistant
│   │   │   ├── orders/               # TrackOrderCard (roll-number-first active order lookup)
│   │   │   └── ui/                   # LoadingSkeleton, States (Empty/Error)
│   │   ├── context/                  # AuthContext, CartContext, ToastContext
│   │   ├── pages/                    # Route pages (StudentDashboard, Menu, Cart, OrderTracking, PickupPass, AIAssistant, Login, RegisterStaff)
│   │   │   └── admin/                # AdminDashboard, MenuManagement, ChefQueue
│   │   ├── App.jsx                   # Router & ProtectedRoute definitions
│   │   └── main.jsx                  # React entry point
│   ├── .oxlintrc.json                # Linter configuration
│   ├── package.json
│   └── vite.config.js
└── server/                           # Express + MongoDB REST API
    ├── seed/
    │   └── seed.js                   # Database seeder (sample menu & demo accounts)
    ├── src/
    │   ├── config/
    │   │   └── db.js                 # MongoDB connection setup
    │   ├── controllers/              # Route handlers (auth, menu, orders, payments, chatbot)
    │   ├── middleware/               # JWT auth, role guard, error & 404 handlers
    │   ├── models/                   # Mongoose schemas (User, MenuItem, Order, Payment)
    │   ├── routes/                   # Express routers mounted under /api/*
    │   ├── services/                 # Business logic (orderNumber.service, chatbot.service)
    │   └── server.js                 # Express app & middleware bootstrap
    ├── test/                         # Server unit tests (node --test)
    ├── .env.example                  # Sanitized environment template
    └── package.json
```

---

## Key Features & Design Decisions

### 1. Guest-First Ordering & Roll-Number Tracking
- **Why:** Students ordering quickly between classes shouldn't have to register or memorize generated `orderNumber`s (e.g. `C-8529`).
- **How it works:**
  - Checkout collects **Name** and **Roll Number**, storing `crave_guest_roll` in `localStorage`.
  - **Track Order** (`TrackOrderCard`) and **CRAVE AI** default to **Roll Number** lookup (`POST /api/orders/track/active`), returning only **active orders** (`placed`, `accepted`, `preparing`, `ready`) while excluding `completed` and `cancelled` history.
  - Direct **Order #** lookup (`POST /api/orders/track`) remains supported as an optional filter and powers 5-second live polling on `/student/orders/:orderId`.

### 2. Soft-Delete Order Before `preparing`
- **Why:** Students should be able to cancel a mistake right after placing an order, but not after the kitchen starts cooking — and cancelled orders should remain in the database for auditability.
- **How it works:**
  - Before issuing `DELETE /api/orders/:id`, the client performs a fresh status poll (`trackOrderApi`) to verify the order is still `placed` or `accepted`.
  - The server enforces ownership (via `rollNumber` or authenticated user/admin) and atomically updates `status` to `'cancelled'` only when `status` is in `['placed', 'accepted']`.

### 3. Deterministic, API-Key-Free CRAVE AI Assistant
- **Why:** Order tracking queries are structured and security-sensitive; a deterministic rule-based parser avoids LLM latency, external API keys, and hallucinated order statuses.
- **How it works:**
  - Available both as a **bottom-right floating chat widget** (`FloatingAIAssistant`) across student pages and as a full page (`/student/assistant`).
  - Extracts Roll Numbers / Order Numbers, queries MongoDB live, and renders clickable **Track #...** buttons.

### 4. Separated Admin Operations & Chef Kitchen Queue
- **Admin Dashboard (`/admin`) & Menu Management (`/admin/menu`):** Manage daily catalog availability, accept incoming `placed` orders, and complete `ready` orders.
- **Chef Kitchen Queue (`/admin/chef`):** Replaces the placeholder Orders page with a 5-second auto-polling FIFO queue split into **Up Next (`accepted`)** → **Start Preparing** and **In Progress (`preparing`)** → **Mark Ready**.

---

## Order Lifecycle

```text
placed ──► accepted ──► preparing ──► ready ──► completed
  │           │            │
  └───────────┴────────────┴──► cancelled
  (student soft-delete allowed only in placed / accepted)
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Backend Setup (`server/`)

```powershell
cd d:\scp\server
npm install
cp .env.example .env
```

Edit `server/.env` with your local/dev values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crave
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Seed sample data and start the API server:

```powershell
npm run seed
npm run dev
```

The API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup (`frontend/`)

```powershell
cd d:\scp\frontend
npm install
npm run dev
```

Optionally configure `frontend/.env` (excluded from Git via root `.gitignore`) if your API is not on the default `http://localhost:5000`:

```env
VITE_API_URL=http://localhost:5000
```

The frontend runs on `http://localhost:5173`.

---

## Available Scripts

| Location | Command | Purpose |
| --- | --- | --- |
| `server/` | `npm run dev` | Start Express API with `nodemon` |
| `server/` | `npm run seed` | Seed sample menu items and demo accounts |
| `server/` | `npm test` | Run backend tests (`node --test`) |
| `frontend/` | `npm run dev` | Start Vite dev server |
| `frontend/` | `npm run lint` | Run `oxlint` across `frontend/src` |
| `frontend/` | `npm run build` | Build production bundle into `frontend/dist/` |

---

## API Endpoints Summary

| Domain | Endpoints | Access |
| --- | --- | --- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public / Auth |
| **Menu** | `GET /api/menu`, `POST /api/menu`, `PUT /api/menu/:id`, `DELETE /api/menu/:id`, `PATCH /api/menu/:id/availability` | Public (GET) / Admin |
| **Orders** | `POST /api/orders`, `POST /api/orders/track`, `POST /api/orders/track/active`, `DELETE /api/orders/:id`, `GET /api/orders/my`, `GET /api/orders/:id`, `GET /api/orders`, `PATCH /api/orders/:id/status` | Guest (Roll #) / Auth / Admin |
| **Payments** | `POST /api/payments/create`, `POST /api/payments/verify`, `GET /api/payments/:orderId` | Guest / Auth |
| **Chatbot** | `POST /api/chatbot/ask` | Public (verified by Roll #) |

---

## Environment & Security Notes
- `.env` and `**/node_modules/` are ignored at the repository root via [.gitignore](file:///d:/scp/.gitignore).
- Never commit real credentials; use [server/.env.example](file:///d:/scp/server/.env.example) with inert placeholders for sharing configuration keys.


## AI Development Experience – Code0

This project (CRAVE) was originally developed independently as a full-stack campus canteen ordering platform. For this assessment, I used the Code0 VS Code extension to review, harden, and extend specific parts of the existing codebase. Below are the development activities where Code0 was used, what it helped with, and what I independently verified before accepting its output.

### 1. Test Writer – Order lifecycle & payment validation tests
**What I asked Code0 to do:** Generate unit/integration tests for order status 
transitions and payment verification logic in `orders.controller.js` and 
`payments.controller.js`.

**What Code0 produced:** npm test passes all 25 tests.

**What I independently verified:**I ran npm test myself and confirmed all 25 tests passed using Node's built-in test runner.

### 2. Bug Hunter – Guest checkout edge cases

**What I asked Code0 to do:** Identify issues in the guest checkout flow (optionalAuthToken middleware and customer fields on the Order model), specifically around roll-number collisions between guests and registered students.

**What Code0 found:** Code0's Bug Hunter identified a roll-number collision vulnerability spanning three areas:
POST /api/orders/track: the ownership check accepts a match against either the guest customer.rollNumber or the populated student's rollNumber, so a guest can claim a registered student's order (or vice versa) if they know the order number.
POST /api/orders/track/active: this unauthenticated route merges guest orders and registered-user orders matching the same roll number into a single response, with no indication of which identity matched — a collision mixes both people's active orders together.
Root cause: optionalAuthToken allows requests through without req.user, and createOrder accepts a guest-submitted roll number without checking it against the User collection. Order.js also has no uniqueness or guest/student exclusivity constraint on customer.rollNumber, and roll-number comparisons are case-insensitive, widening the collision surface.

**What I independently verified:**I confirmed the finding against the actual route and middleware code (orders.controller.js, auth.middleware.js, Order.js) rather than accepting it at face value


### 3. Security Reviewer – Auth & admin route hardening

**What I asked Code0 to do:** Review auth.middleware.js, role.middleware.js, and auth.controller.js for JWT handling, password hashing, and whether admin routes are fully protected.

**What Code0 flagged:**The Security Reviewer identified two high-severity issues: (1) predictable/weak JWT and admin-registration secrets in server/.env and .env.example, with no startup check that fails if secrets are missing or weak, and a public staff-registration endpoint relying on a shared secret rather than a controlled admin-approval flow; (2) roll number used as a de facto authorization credential for order deletion and payment operations under optional authentication — a roll number is not authenticated or secret, so this doesn't prove ownership. It also flagged two medium issues: no rate-limiting/lockout on login or registration, and no token revocation or role-freshness check (a 7-day JWT stays valid even after password change, account deletion, or admin demotion). Menu and order admin routes were confirmed to correctly require both authentication and requireRole('admin') — no missing guard there.

**What I independently verified:** I checked auth.controller.js and confirmed staff registration does rely on a shared secret rather than admin approval, and reviewed orders.controller.js to confirm roll number alone is accepted for delete/payment operations under optionalAuthToken


### 4. Git Helper – Repository cleanup for public submission

**What I asked Code0 to do:** Review the repository for tracked files that shouldn't be public (node_modules, .env files, credentials) and suggest a proper .gitignore and remediation steps before making the repo public.

**What Code0 did:** The single existing commit tracks 2,059 files, including frontend/.env, server/.env, server/.env.example, and 1,946 files under server/node_modules. Only frontend/.gitignore existed, and it didn't cover environment files or server dependencies.

**What I independently verified:** Confirmed the committed .env files by inspecting the commit myself, and treated any credentials in them as compromised regardless of whether they were ever pushed publicly.

### 5. Code0 Chat – Chatbot regex extraction review

**What I asked Code0 to do:** Review the regex-based order-number and roll-number extraction logic in chatbot.service.js and suggest improvements for robustness (case sensitivity, whitespace, minor typos), without increasing false-positive matches.

**What Code0 suggested:** The extraction logic was already case-insensitive (input uppercased, /i flags used), so that wasn't a real gap. The actual issues were boundary and false-positive problems:
Prefixed order patterns could match inside a larger token (e.g., XC-8529 incorrectly extracted as C-8529).
A permissive bare 3–6 digit fallback caused false positives — e.g., "I graduated in 2025" was misclassified as an ORDER_STATUS query with 2025 extracted as an order number.
Whitespace-separated variants (order C - 8529, ORD 123) lost their prefix and were extracted as bare numbers instead of canonical order IDs.
Roll-number extraction failed on spaced input (23 MCA 101) and on the documented example format 101CS20, while 101 from that input was incorrectly pulled out as an order number instead.

**What I independently verified / decided:** tested each of the reported examples manually against the current chatbot.service.js logic and confirmed all four were reproducible, not false positives from the reviewer.
