# Seleor Clone

A full-stack e-commerce app: a **Next.js 14** storefront with a customer dashboard and an admin panel, and an **Express + MongoDB** API. Payments run through **Stripe**, **Payme**, **Click** and **Uzum**.

## Features

- **Storefront**: product listing, product details, success and cancel pages after checkout
- **Authentication**: register and login with email OTP verification (NextAuth on the client, JWT on the server)
- **User dashboard**: personal information, orders, payments, watch list (favorites), settings and password change
- **Admin panel**: manage products (create, update, delete), customers, orders and transactions
- **Payments**: Stripe Checkout with webhook, plus Payme, Click and Uzum merchant APIs
- **Email**: OTP and order status emails via SMTP (Nodemailer)
- **File uploads**: product images via UploadThing
- **Rate limiting** on both the client middleware and the API

## Tech stack

| Layer  | Technologies |
| ------ | ------------ |
| Client | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui (Radix), NextAuth, next-safe-action, React Hook Form, Zod, Zustand, Axios, UploadThing |
| Server | Node.js, Express, MongoDB with Mongoose, JWT, bcrypt, Nodemailer, Stripe, express-rate-limit |

## Project structure

```
seleor-clone/
├── client/                 # Next.js frontend
│   ├── app/
│   │   ├── (auth)/         # sign-in, sign-up
│   │   ├── (root)/         # home, product/[productId], success, cancel
│   │   ├── dashboard/      # user dashboard
│   │   ├── admin/          # admin panel
│   │   └── api/            # NextAuth and UploadThing route handlers
│   ├── actions/            # server actions (auth, user, admin)
│   ├── components/         # UI components (shadcn/ui)
│   ├── hooks/
│   ├── http/               # Axios instance
│   ├── lib/                # auth options, validation, utils, rate limiter
│   ├── types/
│   └── middleware.ts       # rate-limiting middleware
└── server/                 # Express API
    ├── app.js              # entry point
    ├── routes/             # route definitions
    ├── controllers/
    ├── services/           # mail, Payme, Click, Uzum
    ├── middlewares/        # auth, admin, payment provider checks, errors
    ├── models/             # User, Product, Order, Transaction, OTP
    ├── template/           # email templates
    ├── errors/
    ├── enum/
    └── libs/
```

## Getting started

### Prerequisites

- **Node.js 22 LTS.** Node 26 and later will not run this project: `jsonwebtoken` depends on `buffer-equal-constant-time`, which uses `SlowBuffer`, and newer Node versions removed it. Both the API and the website crash on startup.
- MongoDB (local, Atlas or Docker; see below)
- Accounts and keys for the services you want to use: Stripe, UploadThing, an SMTP provider, and optionally Payme, Click and Uzum

### 1. Use Node 22

With Homebrew, install it without changing your default `node`, and put it first on `PATH` in the terminals where you run the project:

```bash
brew install node@22
export PATH=/opt/homebrew/opt/node@22/bin:$PATH
node -v   # v22.x
```

With nvm: `nvm install 22 && nvm use 22`.

### 2. Install dependencies

```bash
cd server && npm install
cd ../client && npm install --legacy-peer-deps
```

The client needs `--legacy-peer-deps` because `eslint-config-next` 15 conflicts with Next 14.

### 3. Start MongoDB

If you don't have MongoDB installed, run it in Docker:

```bash
docker run -d --name seleor-mongo -p 27017:27017 -v seleor-mongo-data:/data/db mongo:7
```

Later, start it again with `docker start seleor-mongo`.

**Local email (optional).** To receive OTP and order emails without a real SMTP provider, run [Mailpit](https://mailpit.axllent.org/). It catches every email and shows it in a web inbox at http://localhost:8025:

```bash
docker run -d --name seleor-mailpit -p 1025:1025 -p 8025:8025 \
  -e MP_SMTP_AUTH_ACCEPT_ANY=1 -e MP_SMTP_AUTH_ALLOW_INSECURE=1 axllent/mailpit
```

Then set `SMTP_HOST=localhost`, `SMTP_PORT=1025`, `SMTP_USER=noreply@seleor.local` and `SMTP_PASSWORD=dev` in `server/.env`.

**Real email with Gmail.** To send codes to users' real inboxes, turn on 2-Step Verification for your Google account and create an app password at https://myaccount.google.com/apppasswords. Then set these in `server/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASSWORD=your16charapppassword
```

Gmail allows about 500 emails a day, and some may land in spam. For production, use a transactional email service with your own domain.

### 4. Configure environment variables

Create `server/.env`:

```env
PORT=5001
CLIENT_URL=http://localhost:3000
MONOGO_URI=mongodb://localhost:27017/seleor   # note: the variable name is spelled MONOGO_URI in app.js
JWT_SECRET=your_jwt_secret

# SMTP
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Payme
PAYME_MERCHANT_ID=
PAYME_MERCHANT_KEY=
PAYME_CHECKOUT_LINK=

# Click
CLICK_SERVICE_ID=
CLICK_MERCHANT_ID=
CLICK_MERCHANT_USER_ID=
CLICK_SECRET_KEY=

# Uzum
UZUM_SERVICE_ID=
UZUM_USERNAME=
UZUM_PASSWORD=

# Optional: outbound static-IP proxy (QuotaGuard)
QUOTAGUARDSHIELD_URL=
```

Create `client/.env.local`:

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:5001
JWT_SECRET=your_jwt_secret   # must match JWT_SECRET on the server
NEXT_AUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
UPLOADTHING_TOKEN=your_uploadthing_token
```

> **Port 5000 on macOS:** AirPlay Receiver (Control Center) listens on port 5000, so the API uses **5001** here. If you change `PORT`, change `NEXT_PUBLIC_SERVER_URL` to match.

Without real keys the app still starts, but these features won't work: email OTP sign-up (SMTP), payments (Stripe, Payme, Click, Uzum) and image uploads (UploadThing).

**Payment providers are optional.** If a provider's keys are empty, its checkout button shows an error such as "Stripe payments are not configured" instead of opening a broken payment page. This applies to Stripe, Payme, Click and Uzum. Without `STRIPE_SECRET_KEY` the admin panel still creates, edits and deletes products. Add a key later to turn Stripe on. Products created while Stripe was off get a Stripe price the next time they're edited.

### 5. Run in development

```bash
# terminal 1
cd server && npm run dev     # http://localhost:5001

# terminal 2
cd client && npm run dev     # http://localhost:3000
```

### 6. Create test accounts

```bash
cd server && npm run seed
```

This creates two accounts:

| Role | Email | Password | Use |
| ---- | ----- | -------- | --- |
| Admin | `admin@seleor.local` | `admin12345` | `/admin` panel |
| User | `user@seleor.local` | `user12345` | Shopping and `/dashboard` |

Set `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` to use other credentials. Running it again leaves existing accounts unchanged. Add products from the admin panel. Prices are entered in UZS.

### 7. Stripe webhook (local)

```bash
stripe listen --forward-to localhost:5001/webhook/stripe
```

Put the signing secret it prints into `STRIPE_WEBHOOK_SECRET`.

## Deploying to Vercel

The client and the server are deployed as **two separate Vercel projects** from the same GitHub repository. Both use Node 22 (set in `engines` in each `package.json`).

### 1. Database: MongoDB Atlas

Vercel can't reach a local MongoDB. Create a free cluster on [MongoDB Atlas](https://cloud.mongodb.com), add a database user, and under **Network Access** allow `0.0.0.0/0`, because Vercel's IP addresses change. Copy the `mongodb+srv://...` connection string. To move local data across:

```bash
docker exec seleor-mongo mongodump --db seleor --archive > seleor.archive
docker run --rm -i mongo:7 mongorestore --uri "mongodb+srv://USER:PASS@cluster.../" --archive < seleor.archive
```

### 2. Server project

- **Root Directory:** `server`
- **Framework Preset:** Other
- `server/vercel.json` sends every request to `server/api/index.js`, which exports the Express app. Locally, `npm run dev` still runs a normal server.
- **Environment variables:** everything from `server/.env.example`, with:
  - `MONOGO_URI`: the Atlas connection string
  - `CLIENT_URL`: the client's Vercel URL, for example `https://seleor.vercel.app` (used for CORS)
  - `JWT_SECRET`: a long random string, also used by the client

### 3. Client project

- **Root Directory:** `client`
- **Framework Preset:** Next.js. `client/vercel.json` sets it explicitly, because a project created with the Vercel CLI defaults to "Other" and then fails at runtime. `client/.npmrc` sets `legacy-peer-deps`, so installs succeed.
- **Environment variables:**
  - `NEXT_PUBLIC_SERVER_URL`: the server's Vercel URL, with no trailing slash
  - `JWT_SECRET`: the same value as on the server
  - `NEXT_AUTH_SECRET`: a long random string
  - `NEXTAUTH_URL`: the client's Vercel URL
  - `UPLOADTHING_TOKEN`: your UploadThing token

Deploy the server first, then the client. Then set the server's `CLIENT_URL` to the client URL and redeploy the server.

Generate secrets with `openssl rand -hex 32`.

## API overview

All routes are prefixed with `/api`, except the Stripe webhook.

| Group | Endpoints |
| ----- | --------- |
| `/auth` | `POST /login`, `POST /register` |
| `/otp` | `POST /send`, `POST /verify` |
| `/user` | `GET /products`, `GET /product/:id`, `GET /profile/:id`; authenticated: `GET /orders`, `GET /transactions`, `GET /favorites`, `GET /statistics`, `POST /add-favorite`, `POST /stripe/checkout`, `PUT /update-profile`, `PUT /update-password`, `DELETE /delete-favorite/:id` |
| `/admin` (admin only) | `GET /products`, `GET /customers`, `GET /orders`, `GET /transactions`, `POST /create-product`, `PUT /update-product/:id`, `PUT /update-order/:id`, `DELETE /delete-product/:id` |
| `/payme` | `POST /payment` (merchant callback), `POST /checkout` |
| `/click` | `POST /prepare`, `POST /complete` (merchant callbacks), `POST /checkout` |
| `/uzum` | `POST /check`, `/create`, `/confirm`, `/reverse`, `/status` (merchant callbacks), `POST /checkout` |
| Webhook | `POST /webhook/stripe` |

## Troubleshooting

| Symptom | Cause and fix |
| ------- | ------------- |
| `TypeError: Cannot read properties of undefined (reading 'prototype')` in `buffer-equal-constant-time` | Wrong Node version. Use Node 22. |
| `npm install` fails with `ERESOLVE` in `client/` | Run `npm install --legacy-peer-deps`. |
| `EADDRINUSE` on port 5000, or requests to 5000 return 403 from AirTunes | macOS AirPlay Receiver uses port 5000. Use 5001, or turn off AirPlay Receiver in System Settings. |
| The API starts but never logs `Connected to MongoDB` | MongoDB isn't running, or `MONOGO_URI` is wrong (keep that spelling). |

## Scripts

| Location | Command | Description |
| -------- | ------- | ----------- |
| server | `npm run dev` | Start the API with nodemon |
| server | `npm start` | Start the API with node |
| server | `npm run seed` | Create the admin and test user accounts |
| client | `npm run dev` | Start Next.js in development |
| client | `npm run build` | Build for production |
| client | `npm start` | Serve the production build |
| client | `npm run lint` | Run ESLint |
