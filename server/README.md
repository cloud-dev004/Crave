# CRAVE Backend

The core backend for the CRAVE Smart Canteen Pre-Ordering System.

## Technologies
- Node.js & Express
- MongoDB Atlas (Mongoose)
- JWT Authentication

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Copy `.env.example` to `.env` and fill in your details:
   ```bash
   cp .env.example .env
   ```

3. **Seed Database**
   This will clear the database and add sample menu items and demo accounts.
   ```bash
   npm run seed
   ```

4. **Start Server**
   ```bash
   npm run dev
   ```

   The server runs on `http://localhost:5000` by default.

## Demo Accounts (After seeding)

- **Admin**: `RollNumber: ADMIN`, `Password: admin123`
- **Student**: `RollNumber: B20CS001`, `Password: student123`

## API Endpoints

### Auth
- `POST /api/auth/register`: Register a new student
- `POST /api/auth/login`: Login
- `GET /api/auth/me`: Get current authenticated user

### Menu
- `GET /api/menu`: View menu (supports `?category=` and `?available=true/false`)
- `POST /api/menu`: Create menu item (Admin only)
- `PUT /api/menu/:id`: Update menu item (Admin only)
- `DELETE /api/menu/:id`: Delete menu item (Admin only)
- `PATCH /api/menu/:id/availability`: Toggle item availability (Admin only)

### Orders
- `POST /api/orders`: Create an order (Auth required)
- `GET /api/orders/my`: Get current student's orders
- `GET /api/orders/:id`: Get a specific order
- `GET /api/orders`: Get all orders (Admin only, supports `?status=`)
- `PATCH /api/orders/:id/status`: Update order status (Admin only)

### Payments (Mock)
- `POST /api/payments/create`: Create mock payment
- `POST /api/payments/verify`: Verify mock payment
- `GET /api/payments/:orderId`: View payment for an order

### Health
- `GET /api/health`: Check API status
