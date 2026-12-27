# ZappMart: Multi-Vendor Marketplace Web App

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38B2AC)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154)

> An online marketplace for Bangladesh where many approved sellers share one storefront and one checkout, with BDT pricing and cash on delivery, SSLCommerz or bKash.

**Live demo:** https://zappmart-multi-vendor.vercel.app · **API:** [MultiVendor-Marketplace-server](https://github.com/shafayat783593/MultiVendor-Marketplace-server)

## Features

**Storefront:** home page with an editable hero, shop, product pages with reviews and an AI review summary, seller pages, and an AI shop assistant.

**Customer** (`/customer`): cart, buy now, checkout by district and upazila, order history and tracking, wishlist, profile, and an application to become a seller.

**Vendor** (`/vendor`): products, inventory, orders, shipments, returns, suppliers, analytics and business profile.

**Admin** (`/admin`): overview, vendor approval, categories, products, orders, returns, customers, analytics, hero editor and site settings.

Light and dark themes are built in.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, TanStack Query, Radix UI and Base UI, Framer Motion, Lucide icons, Biome.

## Getting started

**You need:** Node.js 22+ and the [API server](https://github.com/shafayat783593/MultiVendor-Marketplace-server) running on port 4000.

```bash
git clone https://github.com/shafayat783593/MultiVendor-Marketplace-frontend.git
cd MultiVendor-Marketplace-frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|----------|---------|
| `API_PROXY_TARGET` | Backend origin that Next.js forwards `/api/*` to. Default `http://localhost:4000` |
| `NEXT_PUBLIC_API_URL` | Leave empty to use that proxy (recommended) |

## Scripts

| Command | Does |
|---------|------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the build |

## How it talks to the API

```mermaid
flowchart LR
    Browser -->|/api/*| Next[Next.js rewrite] --> API[Express API]
```

- The browser calls its own origin, so the auth cookies stay first-party even though the two apps are deployed separately.
- When the access token expires, the API client refreshes the session once and repeats the request.
- `RoleGuard` sends guests to the login page and shows "access denied" to the wrong role. The API enforces the same rules.

## Project structure

```
src/
  app/
    (public)/     storefront, login, register
    customer/     customer dashboard
    vendor/       vendor dashboard
    admin/        admin dashboard
  components/     ui, site, dashboard, hero, auth
  hooks/          session, cart and wishlist
  lib/            API client, role rules, formatting
```

## Contributing

Branch from `dev`, and open a pull request back into `dev`.
