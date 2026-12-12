# CineGo – Movie Ticket Reservation

A front-end demo for a movie ticket reservation system. Customers can book seats and snacks; staff and managers manage bookings, movies, and sales.

**Note:** Data is shared through a small Node/Express server (`server.js`) backed by MongoDB, so customers and staff on different devices see the same bookings. If the server isn't available the app falls back to browser `localStorage` (single-browser demo mode). Role checks are not real security.

## Features

- **Customer portal** (`customer.html`)
  - Browse movies and reserve seats
  - Optional snacks
  - Guest booking (keeps a reference number) or sign up / log in
  - Logged-in customers can view **My Bookings** and waitlist notifications
  - Senior/PWD discount applies to tickets only

- **Staff / Manager portal** (`staff.html`)
  - Single login page; access depends on role

| Role    | Login              | Access |
|---------|--------------------|--------|
| Manager | `manager` / `manager123` | Bookings & Waitlist (accept/deny) + Ticket Sales History + Snack Sales History + Movie Management + Snacks |
| Staff   | `staff1` / `staff1123` or `staff2` / `staff2123` | Bookings & Waitlist (accept/deny only) |

## Booking Flow

1. Customer books → status **"Waiting for staff"** (seats are held)
2. Staff or manager **Accept** or **Deny** on the Bookings & Waitlist tab
3. Denying frees the seats and notifies the next person on the waitlist
4. Accepted bookings are locked (cannot be cancelled)

Snacks: stock decreases on booking and is restored if the booking is denied.

## Deploy on Render

1. Create a free MongoDB Atlas cluster, add a database user, allow `0.0.0.0/0` under Network Access, then copy the connection string (Connect -> Drivers).
2. Push this repo to GitHub.
3. Render -> New -> **Web Service** -> pick the repo.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment variable: `MONGODB_URI` = your Atlas connection string
4. Deploy. `/customer.html` and `/staff.html` now share data across devices.

(`render.yaml` is included, so New -> Blueprint also works.)

## How to Run locally

```bash
npm install
npm start          # http://localhost:3000 (uses data.json when MONGODB_URI is not set)
```

Front-end only (localStorage mode):

```bash
# Using Python (inside public/)
cd public && python -m http.server 8000

# Or PHP
php -S localhost:8000

# Or VS Code Live Server
```

Then open:

- http://localhost:8000/          → choose portal
- http://localhost:8000/customer.html
- http://localhost:8000/staff.html

You can keep the customer page and staff panel open in two tabs; they stay in sync automatically.

## Project Structure

```
├── server.js           # Express server + /api/db
├── package.json
├── render.yaml
└── public/             # all files below live here
    ├── index.html      # Portal chooser
├── customer.html       # Customer booking interface
├── staff.html          # Staff / manager panel
├── style.css           # Shared styles
├── core.js             # Shared utilities / data layer
├── customer.js         # Customer logic
├── staff.js            # Staff / manager logic
├── images/             # Movie posters and logos
└── README.md
```

## Demo Credentials

- **Manager:** `manager` / `manager123`
- **Staff:** `staff1` / `staff1123` or `staff2` / `staff2123`
