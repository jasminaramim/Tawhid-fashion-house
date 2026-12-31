# Tawhid Fashion House (তাওহীদ ফ্যাশন হাউজ)

> **দাম কম-বেশি হতে পারে, বিশ্বাসে নেই কোনো ছাড় — তাওহীদ ফ্যাশনের পিওর কটন মানেই প্রিমিয়াম উপহার।**

A full-stack, 100% MongoDB-powered e-commerce storefront and admin CMS built with **React 19**, **Vite 8**, **Tailwind CSS 4**, **Express**, and **Mongoose (MongoDB Atlas)**.

---

## Features

### Storefront
- **100% Dynamic from MongoDB** — Company info, categories, products, video reels, testimonials, delivery zones, and reseller details are fetched live from `/api/storefront`.
- **Product Variations** — Color and size variations configurable per product from `/admin` and selectable on product detail pages, preserved through Cart, Checkout, and Orders.
- **Shopping Cart & Checkout** — Persistent cart, free delivery threshold, delivery zone calculation, and multiple payment methods:
  - **Cash on Delivery (COD)**
  - **bKash** (Manual Send Money + TrxID + optional screenshot upload)
  - **Nagad** (Manual Send Money + TrxID + optional screenshot upload)
  - **Rocket** (Manual Send Money + TrxID + optional screenshot upload)
- **Showroom Video Reels** — Full video upload & playback support in the hero reel player and fullscreen lightbox.
- **Customer Reviews** — Interactive 5-star review submission both on the **Home page** and **under every product**, synced live with MongoDB.
- **Reseller Recruitment** — Integrated reseller inquiry form with WhatsApp deep links.
- **Responsive Design** — Optimized for both mobile and desktop with smooth Framer Motion animations.

### Admin Dashboard (`/admin`)
- **Persistent Login** — Token-based auth with 7-day session lifetime.
- **Mobile-First Navigation** — Sticky header with hamburger menu and slide-over sidebar drawer on mobile.
- **Clickable Overview Cards** — One-tap navigation from stats directly to Products, Categories, Orders (including Pending filter), Resellers, Video Reels, and Reviews.
- **Full CRUD Management:**
  - **Products** (Add/Edit/Delete with image upload, color & size variations; 2-column card grid on mobile, table on desktop)
  - **Categories** (Add/Edit/Delete with image upload)
  - **Orders** (Filter by status, complete Order Details Modal with customer info, items, price breakdown, payment TrxID & screenshot preview, one-click **Approve / Pending / Reject**)
  - **Video Reels** (Add/Edit/Delete with cover image & direct video upload up to 25 MB)
  - **Testimonials / Reviews** (View, add, delete)
  - **Reseller Applications** (Approve / Reject / Delete)
  - **Company Info & Branding** (Edit phones, email, address, logos, posters, delivery threshold, and upload images directly)
  - **Users & Admins** (Role-based user management for admins)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Framer Motion, Lucide React
- **Backend:** Express 4, Node.js, TSX
- **Database:** MongoDB Atlas via Mongoose 9

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tawhid_fashion_house?retryWrites=true&w=majority"
   ADMIN_USERNAME="admin"
   ADMIN_PASSWORD="your-strong-password"
   SESSION_SECRET="your-random-session-secret"
   PORT=3000
   ```

3. **Seed initial data into MongoDB**
   ```bash
   npm run seed
   ```
   *(Optional)* Seed sample demo orders for testing `/admin`:
   ```bash
   npx tsx seed/seedOrders.ts
   ```


4. **Build for production**
   ```bash
   npm run build
   ```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Express + Vite dev server |
| `npm run build` | Builds production frontend bundle into `dist/` |
| `npm run seed` | Seeds company info, categories, products, reels, reviews & admin user |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## License

Developed by **Jronix Software Solutions** for **Tawhid Fashion House**.
