# EcoCollect — Smart Waste Collection & Recycling Platform (Client)

EcoCollect helps households and businesses request scheduled waste collection,
track it from approval to recycling, pay the collection fee online, and see
exactly how much of their waste was recycled. Built for Assignment 10
(CAT 0014) with three roles: **Admin**, **Operator** and **Customer**.

- **Live client:** _placeholder — add Vercel URL after deployment_
- **Live server:** _placeholder — add Render URL after deployment_
- **Client repo:** https://github.com/mehedy83/EcoCollect-client _(placeholder)_
- **Server repo:** https://github.com/mehedy83/EcoCollect-server _(placeholder)_

## Features

### Public website
- Emerald EcoCollect branding with a cycle-arrows + leaf logo, identical
  logo/name lockup in header and footer, dark/light theme toggle.
- Home: hero with Request Waste Pickup / Explore Services, dynamic active
  waste categories from MongoDB, Why Choose Us, How It Works (5 steps),
  Recycling Awareness, service areas, testimonials and FAQ.
- About Us, Services (live category cards), Waste Categories (accepted
  examples, price per kg, details modal, Request Pickup), Privacy Policy and
  Terms & Conditions pages.
- Floating AI Waste Management Assistant (Gemini via the backend) with
  suggested questions, loading and error states, multi-message history.

### Authentication & roles
- BetterAuth email/password + Google sign-in; registration collects name,
  email, phone and password and always creates a **Customer** (role forced
  server-side, never selectable in the UI).
- Role redirects: Customer → `/dashboard`, Operator → `/operator/dashboard`,
  Admin → `/admin/dashboard`. Route guards wait for the session, send
  logged-out users to Login and wrong roles to Access Denied.
- Private API calls send the BetterAuth JWT as `Authorization: Bearer <token>`.
- Same-origin `/api` proxy rewrites keep session cookies first-party so login
  survives Brave/Chrome cross-site cookie blocking.

### Customer dashboard
- Overview with 6 summary cards, recent requests and a Recharts status chart.
- 5-step Request Pickup wizard: multi-select categories → estimated kg,
  description and waste image per category → pickup address, active service
  area, date and time slot → review with estimated fee → submit with a
  confirmation showing the request number.
- My Requests with search, status filter, sorting, pagination and badges;
  request details with status timeline, cancel (Requested/Approved/Scheduled
  only), **Pay Now** when Awaiting Payment, and the recycling summary.
- Payment history with details modal; payment success/fail/cancel pages that
  verify the transaction with the server instead of trusting the URL.
- Profile view/update with Cloudinary image upload (URL fallback included).

### Operator dashboard
- Overview cards plus Recharts collection statistics, category distribution
  and collected-weight charts.
- Assigned requests with search/filter/pagination; request management with
  pickup scheduling, actual-weight collection recording, proof image upload,
  collection notes and final-fee preview (fee calculated on the backend).
- Recycling page: recyclable/non-recyclable split per category with
  `recyclable + non-recyclable = actual weight` validation, recycling-center
  selection, processing notes and Mark as Completed.

### Admin dashboard
- Overview with 9 summary cards and 5 Recharts: monthly requests, monthly
  revenue, category distribution, recycled vs non-recycled, status
  distribution.
- Full CRUD for waste categories (image upload, price/kg, accepted examples,
  active toggle), service areas and recycling centers.
- Operator management: create accounts (name/email/phone/temporary password),
  details with collection statistics, activate/deactivate, delete with
  confirmation dialog.
- Collection requests with search, status/payment filters and pagination;
  approve + assign operator, reject with reason, and reassign operator.
- Transactions view with search, status filter and details modal.

### Platform-wide
- In-app notifications bell with unread badge, mark-read and mark-all-read.
- Loading skeletons, custom 404 / 500 / Unauthorized / Access Denied pages,
  toast notifications (no `alert()`), confirmation dialogs for destructive
  actions, fully responsive with no horizontal scrolling.

## Tech stack & packages

- **Next.js (App Router, JavaScript)** + **React**
- **Tailwind CSS v4** with hand-written ShadCN-style UI primitives
  (button, card, input, select, badge, dialog, table, skeleton)
- **BetterAuth** client with the JWT plugin (`better-auth`)
- **Recharts** for dashboard charts
- **Motion** (`motion/react`) for subtle animations
- **react-hot-toast** for toast notifications
- **lucide-react** icons, `clsx` + `tailwind-merge` +
  `class-variance-authority` for component variants
- **Cloudinary** signed uploads (signature issued by the server)

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

The EcoCollect server (Express + MongoDB) must be running for data,
authentication, payments, uploads and the AI assistant. Locally it is
expected at `http://localhost:5000`.

## Environment variables

Names only — never commit real values. See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL. In production the client proxies `/api/*` to this origin through `next.config` rewrites (first-party cookies). |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | BetterAuth base URL. Locally point at the local server; in production use the client origin so auth goes through the same-origin proxy. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public Cloudinary cloud name. Uploads are signed by the server (`POST /api/uploads/signature`); no secret lives in the client. |

## Demo credentials

> Fill in after seeding/deployment. Do not commit real passwords to the repo;
> share demo credentials with the submission form instead.

- **Admin:** `admin@ecocollect.com.bd` / _(set during server setup)_
- **Operator:** `operator@ecocollect.com.bd` / _(set by admin)_
- **Customer:** `customer@ecocollect.com.bd` / _(set during seed)_

## Challenges faced

- **Cross-site session cookies:** Brave/Chrome block third-party cookies, so
  Google login appeared to succeed but the session vanished. Solved by
  proxying `/api/*` (auth + API) through the client origin with Next.js
  rewrites, making cookies first-party.
- **Role-based routing without flicker:** guards must wait for the session
  check before redirecting, otherwise a logged-in user reloading a private
  route is bounced to Login; wrong roles land on Access Denied with a link to
  their own dashboard.
- **Payment trust:** the success page never marks anything paid — it asks the
  server to verify the transaction with the gateway, and only a verified
  `PAID` result is shown as success, so failed/cancelled payments can be
  retried safely.
- **Fee integrity:** estimated fees are previewed in the wizard, but the
  final fee is always calculated on the backend from actual weights and the
  unit prices saved with the request — the client never sets prices.
- **Recycling validation:** recyclable + non-recyclable must equal the actual
  collected weight per category; the form validates live before submitting.
- **Upload resilience:** signed Cloudinary uploads validate type/size on the
  client and degrade gracefully to an image-URL field when uploads are not
  configured on the server yet.
