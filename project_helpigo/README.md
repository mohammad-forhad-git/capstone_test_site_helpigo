# Helpigo backend (Node.js + Express + SQLite)

## Run
```bash
npm install
cp .env.example .env        # then set JWT_SECRET
npm run seed                # optional demo data (password: password123)
npm run dev                 # http://localhost:3000
```
Put all your frontend files (homePage.html, login.html, signup.html, dashboards, css, js)
in `public/`. Open http://localhost:3000.

Demo logins after seeding: customer `01711111111`, helper `01722222222`, admin `01700000000`.

## API (all JSON; send `Authorization: Bearer <token>` except auth routes)

| Method | URL | Who | What |
|---|---|---|---|
| POST | /api/auth/register | public | multipart: role, name, phone, email, area, password, (helper: nid, travel[], nid_front, nid_back, photo) |
| POST | /api/auth/login | public | `{identifier, password, role}` or `{identifier, otp, role}` |
| POST | /api/auth/otp/send | public | `{phone}` (code is printed in console until you add an SMS gateway in lib/otp.js) |
| GET | /api/auth/me | any | current user |
| GET | /api/customer/dashboard | customer | task, approval, costs, payment, orders, addresses, notifications |
| PUT | /api/customer/payment | customer | `{method}` bKash / Nagad / Cash / Online |
| GET/POST/DELETE | /api/customer/addresses(/:id) | customer | saved addresses |
| POST | /api/tasks/quote | customer | price preview |
| POST | /api/tasks | customer | `{service, pickup, dropoff, distance_km, shopping_est, vehicle?, payment_method?, notes?, area?}` |
| GET | /api/tasks?status=completed | customer | order history |
| GET | /api/tasks/:id | customer | one task |
| POST | /api/tasks/:id/approve \| decline \| cancel | customer | |
| POST | /api/tasks/:id/rating | customer | `{rating: 1-5, review?}` |
| GET | /api/helper/dashboard | helper | stats, week, requests, active, recent |
| PUT | /api/helper/availability | helper | `{available: true/false}` |
| POST | /api/helper/requests/:id/accept \| reject | helper | |
| POST | /api/helper/tasks/:id/status | helper | accepted → pickup → delivery |
| POST | /api/helper/tasks/:id/complete | helper | |
| POST | /api/helper/tasks/:id/expenses | helper | `{amount, note}` |
| POST | /api/helper/tasks/:id/receipt | helper | multipart: receipt (image), amount? |
| GET | /api/admin/helpers?status=pending | admin | helpers waiting for ID review |
| POST | /api/admin/helpers/:id/verify | admin | `{verified: true}` |
| GET | /api/files/receipt/:taskId, /api/files/helper/:id/:field | auth | private uploads (need the Bearer header, so fetch() then use a blob URL) |

## Rules built in
- Helpers can't accept tasks until an admin verifies their ID (set `AUTO_VERIFY_HELPERS=true` for demos).
- A task can be accepted by only one helper (atomic UPDATE), and a helper can have one active task.
- Customer has one active task at a time.
- Extra transport fare needs customer approval; approved fare replaces the estimate (never charged twice).
- Helper must upload a receipt (when shopping > 0) before delivery, and can't finish while an expense is pending.
- Pricing (lib/pricing.js): ৳100 service + ৳15/km + transport estimate + ৳10 platform.
- NID images are never served publicly.
