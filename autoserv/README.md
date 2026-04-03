# AutoServ — Vehicle Service Booking & Invoice System
## React + Node.js + MongoDB

---

## DATABASE INFORMATION
- **Database Name:** `vehicle_service_db`
- **Collections:** `users`, `service_bookings`, `invoices`
- **Type:** MongoDB (local or Atlas)

---

## PROJECT STRUCTURE

```
autoserv/
├── backend/
│   ├── config/
│   │   └── db.js                 ← MongoDB connection
│   ├── middleware/
│   │   └── auth.js               ← JWT + role guard
│   ├── models/
│   │   ├── User.js               ← Collection: users
│   │   ├── Booking.js            ← Collection: service_bookings
│   │   └── Invoice.js            ← Collection: invoices
│   ├── routes/
│   │   ├── auth.js               ← /api/auth
│   │   ├── bookings.js           ← /api/bookings
│   │   └── invoices.js           ← /api/invoices
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js                ← Routes + role guards
    │   ├── index.js
    │   ├── index.css
    │   ├── context/
    │   │   └── AuthContext.js    ← Login/register/logout state
    │   ├── utils/
    │   │   └── helpers.js        ← Date, currency, badge helpers
    │   ├── components/
    │   │   ├── Sidebar.js        ← Role-aware sidebar nav
    │   │   ├── Modal.js          ← Reusable modal component
    │   │   ├── Badge.js          ← Status & payment badges
    │   │   ├── Styles.js         ← Global CSS injected once
    │   │   └── InvoicePrint.js   ← Print-to-PDF builder
    │   └── pages/
    │       ├── Login.js
    │       ├── Register.js
    │       ├── customer/
    │       │   ├── CustomerLayout.js
    │       │   ├── CustomerDashboard.js
    │       │   ├── BookService.js
    │       │   ├── MyBookings.js
    │       │   └── MyInvoices.js
    │       └── admin/
    │           ├── AdminLayout.js
    │           ├── AdminDashboard.js
    │           ├── AllBookings.js
    │           ├── Customers.js
    │           ├── CreateInvoice.js
    │           └── AllInvoices.js
    └── package.json
```

---

## PREREQUISITES — INSTALL THESE FIRST

### 1. Install Node.js
- Download from: https://nodejs.org (choose LTS version)
- After install, verify: open terminal → type `node -v` → should show version number

### 2. Install MongoDB
- Download from: https://www.mongodb.com/try/download/community
- Install with default settings
- Also install **MongoDB Compass** (GUI tool) — available at same link

### 3. Verify installations
Open terminal/command prompt and run:
```bash
node -v       # Should show: v18.x.x or higher
npm -v        # Should show: 9.x.x or higher
```

---

## STEP-BY-STEP IMPLEMENTATION

### STEP 1 — Extract the project
Extract `autoserv.zip` to a folder, for example:
```
Windows: C:\Projects\autoserv\
Mac/Linux: ~/Projects/autoserv/
```

After extracting you will see two folders: `backend/` and `frontend/`

---

### STEP 2 — Start MongoDB

**Windows:**
```bash
# Open Command Prompt as Administrator, run:
net start MongoDB
```
Or simply open **MongoDB Compass** — it starts MongoDB automatically when you connect.

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

**Verify MongoDB is running:**
Open MongoDB Compass → Connect to `mongodb://localhost:27017` → You should connect successfully.

---

### STEP 3 — Setup and run the Backend

Open a terminal in the `autoserv/backend/` folder:

```bash
# Step 3a: Go into backend folder
cd autoserv/backend

# Step 3b: Install all dependencies
npm install

# Step 3c: Start the backend server
npm start
```

**You should see:**
```
🚀 Server on http://localhost:5000
✅ MongoDB Connected: localhost
📦 Database: vehicle_service_db
```

> Keep this terminal open. Do NOT close it.

**If you want auto-restart on file changes (for development):**
```bash
npm run dev
```

---

### STEP 4 — Setup and run the Frontend

Open a **NEW** terminal (keep the backend terminal running) in the `autoserv/frontend/` folder:

```bash
# Step 4a: Go into frontend folder
cd autoserv/frontend

# Step 4b: Install all dependencies
npm install

# Step 4c: Start the React development server
npm start
```

**You should see:**
```
Compiled successfully!
Local: http://localhost:3000
```

Your browser will open automatically at `http://localhost:3000` and show the login page.

---

### STEP 5 — Create an Admin Account

**Method A — Register and promote (Recommended)**

1. Go to `http://localhost:3000/register`
2. Fill in: Name, Email, Phone, Password → click **Create Account**
3. You will be logged in as a customer
4. Open **MongoDB Compass**
5. Connect to `mongodb://localhost:27017`
6. In the left panel: click `vehicle_service_db` → click `users`
7. Find your user document
8. Click the **Edit** (pencil) icon
9. Change `"role": "customer"` to `"role": "admin"`
10. Click **Update**
11. Go back to the browser → click **Sign Out**
12. Login again with same email/password → you will now land on the **Admin Panel**

**Method B — Create admin directly in MongoDB Compass**

In Compass → `vehicle_service_db` → `users` → click **ADD DATA** → **Insert Document**:
```json
{
  "name": "Admin User",
  "email": "admin@autoserv.com",
  "phone": "9876543210",
  "address": "Chennai",
  "role": "admin",
  "createdAt": { "$date": "2024-01-01T00:00:00Z" }
}
```
> Note: You must hash the password. Use Method A for simplicity.

---

### STEP 6 — Create a Customer Account

1. Open a **new incognito/private browser window** (or use a different browser)
2. Go to `http://localhost:3000/register`
3. Register with different email — role will automatically be `customer`
4. You will land on the **Customer Portal**

---

## COMPLETE USAGE WORKFLOW

### Customer Flow:
```
Register / Login
    ↓
Book Service:
  - Enter name, address, phone
  - Select vehicle type, brand, model
  - Enter registration number, year, KM reading
  - Select service type (Free / Paid / 1st Service etc.)
  - Write description of issue
  - Click Submit Booking
    ↓
My Bookings → Click "Track" → See live status timeline
    ↓
My Invoices → View invoice → Print / Save as PDF
```

### Admin Flow:
```
Login (role = admin)
    ↓
Dashboard → See all stats
    ↓
Service Bookings:
  - See all customer bookings
  - Search by customer name / vehicle / reg. no.
  - Filter by status
  - Click "View" → See full booking details
  - Click "Status" → Update service status + write note to customer
  - Click "Invoice" → Jump directly to Create Invoice
    ↓
Customers:
  - See all registered customers
  - Search by name / email / phone
  - Click "Invoice" → Jump to invoice creation for that customer
    ↓
Create Invoice:
  Step 1: Select customer → Select their booking
          (all vehicle & customer details auto-fill)
  Step 2: Enter company name, address, phone, GSTIN
  Step 3: Verify auto-filled customer & vehicle data
  Step 4: Add spare parts (+ Add Spare Part button for more rows)
          - Part Name, Part No., Qty, Unit Price → Amount auto-calculated
  Step 5: Enter labour charges + other charges (+ Add Other Charge)
  Step 6: GST % applied → Sub Total, GST, Grand Total auto-calculated
          Set invoice date and notes
  → Click "Generate Invoice"
  → Invoice preview opens immediately
  → Click "Print / Save PDF" → Browser print dialog → Save as PDF
    ↓
All Invoices:
  - Filter by date range (From / To)
  - Filter by payment status (Unpaid / Partial / Paid)
  - See revenue summary totals
  - Click "💰 Pay" → Record payment (mode, amount, status)
  - Click "View" → View full invoice → Print / Payment
```

---

## API ENDPOINTS REFERENCE

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | /api/auth/register | Public | Register new customer |
| POST | /api/auth/login | Public | Login (admin or customer) |
| GET | /api/auth/me | Auth | Get current user |
| POST | /api/bookings | Customer | Create service booking |
| GET | /api/bookings/my | Customer | Get own bookings |
| GET | /api/bookings/all | Admin | Get all bookings |
| GET | /api/bookings/customers | Admin | Get all registered customers |
| GET | /api/bookings/:id | Auth | Get single booking details |
| PUT | /api/bookings/:id/status | Admin | Update service status |
| POST | /api/invoices | Admin | Create invoice |
| GET | /api/invoices/all | Admin | All invoices (with filters) |
| GET | /api/invoices/my | Customer | Own invoices |
| GET | /api/invoices/:id | Auth | Single invoice |
| PUT | /api/invoices/:id/payment | Admin | Record payment |

---

## TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| `npm install` fails | Make sure Node.js is installed: `node -v` |
| `MongoDB connection error` | Start MongoDB first (Step 2) |
| `Port 5000 in use` | Open `backend/.env` → change `PORT=5000` to `PORT=5001` |
| `Port 3000 in use` | React will ask to use 3001 automatically — press `Y` |
| Blank page in browser | Open browser DevTools (F12) → Console tab → check error |
| Login says "Invalid email" | Make sure backend is running on port 5000 |
| Admin panel not showing | Make sure `role` field is exactly `"admin"` in MongoDB |
| Invoice print not working | Allow pop-ups for localhost in your browser |
| `npm start` frontend error | Delete `node_modules/` folder → run `npm install` again |
| CORS error in console | Make sure backend is running and CORS allows `http://localhost:3000` |

---

## ENVIRONMENT CONFIGURATION

`backend/.env` (edit if needed):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/vehicle_service_db
JWT_SECRET=autoserv_jwt_secret_2024
JWT_EXPIRES=7d
```

**For MongoDB Atlas (cloud):**
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/vehicle_service_db
```

---

## TECH STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Styling | Custom CSS-in-JS (no UI library dependency) |
| PDF/Print | Browser native print API |

---

## QUICK START COMMANDS (Summary)

```bash
# Terminal 1 — Backend
cd autoserv/backend
npm install
npm start

# Terminal 2 — Frontend (new terminal)
cd autoserv/frontend
npm install
npm start
```

Open browser: `http://localhost:3000`
