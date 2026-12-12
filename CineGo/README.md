# CineGo – Movie Ticket Reservation

A web-based movie ticket reservation system. Customers pick a movie, choose seats and snacks, and reserve online. Cinema staff and the manager handle bookings, movies, snacks, and sales from a staff panel.

- **Live website:** https://cinego-iwmc.onrender.com
- **Source code:** https://github.com/dervravilo-spec/CineGo

> The site is hosted on Render's free tier, which sleeps when idle. The first load after a quiet period can take about a minute.

## Purpose

Reserving cinema seats by phone or at the counter is slow and easy to get wrong, and double bookings happen. CineGo replaces that with an online booking flow where customers see which seats are free, staff review every booking in one place, and snack stock is tracked automatically.

## Intended Users

| User | What they do |
|---|---|
| Customers (guests) | Browse movies, reserve seats and snacks, and keep a reference number. No account needed. |
| Customers (registered) | Same as guests, plus view **My Bookings** and waitlist notifications. |
| Staff | Accept or deny bookings and manage the waitlist. |
| Manager | Everything staff can do, plus ticket and snack sales history, movie management, and snack management. |

## Main Features

### Customer portal (`customer.html`)

- Browse the movies, with posters, genre, rating, and showtimes.
- Pick a date, showtime, and seats from a seat map (rows A–F, 8 seats per row). Seats already held or booked are not offered.
- Add optional snacks. Stock is checked and reduced when the booking is made.
- Choose a payment option (for example, pay at the counter).
- Senior and PWD discounts apply to **tickets only**, not snacks.
- Book as a guest (you get a reference number to show at the counter) or sign up and log in.
- Logged-in customers can view **My Bookings** and receive waitlist notifications when a seat opens up.

### Staff / Manager portal (`staff.html`)

One login page; what you can see depends on your role.

| Role | Access |
|---|---|
| Manager | Bookings & Waitlist (accept/deny), Ticket Sales History, Snack Sales History, Movie Management, Snacks |
| Staff | Bookings & Waitlist (accept/deny only) |

### Booking flow

1. A customer books, and the status becomes **"Waiting for staff"**. The seats are held.
2. Staff or the manager **accepts** or **denies** the booking on the Bookings & Waitlist tab.
3. Denying a booking frees the seats, returns the snacks to stock, and notifies the next person on the waitlist.
4. Accepted bookings are locked and cannot be cancelled.

## Technologies Used

| Technology | Role in the project |
|---|---|
| HTML (`index.html`, `customer.html`, `staff.html`) | Page structure for the portal chooser, customer portal, and staff panel. |
| CSS (`public/style.css`) | Styling, flexible grid layouts for different screen sizes, and a dark color scheme. |
| JavaScript (`core.js`, `customer.js`, `staff.js`) | Booking logic, seat selection, login and roles, and calls to the server API. |
| Node.js and Express (`server.js`) | Web server that serves the pages and provides the `/api/db` endpoint used to share data between devices. |
| MongoDB Atlas (`mongodb` driver) | Persistent database that stores users, movies, bookings, waitlist, and snacks. |
| JSON file (`data.json`) | Local storage used by the server when `MONGODB_URI` is not set (development only). |
| Browser `localStorage` | Fallback storage when the server cannot be reached (single-browser demo mode). |
| Data structures (`core.js`) | Queue, priority queue, set, and map (see below). |
| Git and GitHub | Version control and source code hosting. |
| Render | Hosting and deployment of the live website. |

### Data structures in use

| Structure | Where it is used |
|---|---|
| Priority queue (`PriorityQueue`) | Waitlist: when seats are freed, the highest-priority waiting customer (then the earliest) is notified first. |
| Queue (`Queue`) | Recent activity log, keeping the last 8 entries (oldest removed first). |
| Set (`Set`) | The seats a customer has currently selected. |
| Map (`Map`) | Movie ID to movie, for fast lookup of movie details. |

`core.js` also defines a `Stack` class, which is not used by the live booking logic yet.

## Security

What is in place:

- Customer and staff passwords are stored as salted SHA-256 hashes, not as plain text.
- All user-supplied text is escaped before it is shown on the page, which protects against script injection.
- Registration input is validated (username format, Philippine mobile number, email, password length).
- The login form is locked for 30 seconds after 5 failed attempts.
- Staff-only and manager-only screens and actions are checked by role in the interface, and accepted bookings are locked.

**Known limitations (demo level):**

- Role checks and the login lockout run in the browser. The server API (`/api/db`) does not yet check who is calling it, so it should not be used with real customer data.
- The demo staff accounts below are public. Do not reuse these passwords anywhere else.

## Project Structure

Paths are relative to the project folder (`CineGo/` in the repository).

```
├── server.js             Express server and /api/db endpoint
├── package.json
├── render.yaml           Render deployment settings
├── README.md
└── public/
    ├── index.html        Portal chooser (customer or staff)
    ├── customer.html     Customer booking interface
    ├── staff.html        Staff / manager panel
    ├── style.css         Shared styles
    ├── core.js           Shared data layer, login, roles, and booking rules
    ├── customer.js       Customer logic
    ├── staff.js          Staff / manager logic
    └── images/           Movie posters and logos
```

## Running Locally

**Requirements:** Node.js 18 or newer.

```bash
git clone https://github.com/dervravilo-spec/CineGo.git
cd CineGo/CineGo
npm install
npm start
```

Then open http://localhost:3000.

Without `MONGODB_URI`, the server stores data in a local `data.json` file. To use MongoDB locally, set `MONGODB_URI` before `npm start`.

Front-end only (browser `localStorage` mode, no server):

```bash
cd public && python -m http.server 8000
```

Then open http://localhost:8000. In this mode you can keep the customer page and staff panel open in two tabs and they stay in sync.

## Deployment (Render)

1. Create a free MongoDB Atlas cluster, add a database user, allow `0.0.0.0/0` under Network Access (demo only; restrict this in production), then copy the connection string (Connect -> Drivers).
2. Push the repository to GitHub.
3. In Render, choose New -> **Web Service** and pick the repository, with these settings:

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | `CineGo` (needed because the project is inside a nested folder) |
| Build command | `npm install` |
| Start command | `npm start` |

### Environment variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string. Without it the server uses `data.json`, which resets whenever Render restarts the service. |
| `MONGODB_DB` | Database name (default: `cinego`). |
| `PORT` | Port to listen on. Render sets this automatically. |

The health check path is `/healthz`. `render.yaml` can also be used with New -> Blueprint when it is at the repository root.

**Data persistence:** with `MONGODB_URI` set, bookings and menu changes are kept in MongoDB. Without it, they are lost when the free instance restarts.

## Demo Credentials

For the staff panel (`/staff.html`). These are demo accounts only.

| Role | Username | Password |
|---|---|---|
| Manager | `manager` | `manager123` |
| Staff | `staff1` | `staff1123` |
| Staff | `staff2` | `staff2123` |

## Testing Checklist

- [ ] The website URL opens, and all pages and navigation links work.
- [ ] The movie list loads with posters.
- [ ] A guest can pick seats, add snacks, and receive a reference number.
- [ ] A customer can sign up, log in, and see **My Bookings**.
- [ ] Staff can log in and accept or deny a booking, and denying frees the seats.
- [ ] Manager-only tabs are hidden from regular staff.
- [ ] A booking made on one device shows up on the staff panel on another device.
- [ ] The layout works on desktop and mobile screen sizes.
- [ ] No broken links, missing images, or repeated errors appear.

## Team

- _Add member name_
- _Add member name_
- _Add member name_

## Acknowledgements

Movie posters and titles belong to their respective owners and are used for demonstration only.

© 2026 CineGo
