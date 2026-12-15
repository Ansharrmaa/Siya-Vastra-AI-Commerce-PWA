# Siya Vastra — Luxury AI Couture Storefront & Enterprise Admin PWA

> **Production React 18 + TypeScript + Vite PWA** for **Siya Vastra** — featuring a **"Quiet Luxury"** editorial storefront, **Google Sign-In & OTP Auth**, **Razorpay UPI QR/VPA Checkout**, **Ask Siya AI Concierge**, an **Installable Android & iPhone PWA**, and a **Role-Based Enterprise Admin Suite**.

[![Live Storefront](https://img.shields.io/badge/Live%20App-siyavastra.in-8b1d2c?style=flat-square)](https://www.siyavastra.in)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=flat-square&logo=render)](https://siya-vastra-backend.onrender.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

---

## Live Production Links

- **Customer Storefront & PWA (Custom Domain):** https://www.siyavastra.in (Vercel: https://siya-vastra.vercel.app)
- **Admin Console:** https://www.siyavastra.in/admin
- **Backend API (Render):** https://siya-vastra-backend.onrender.com
- **Backend Repository:** [Ansharrmaa/Siya-Vastra-Enterprise-Commerce-API](https://github.com/Ansharrmaa/Siya-Vastra-Enterprise-Commerce-API)

---

## Storefront & Mobile PWA Features

- **"Quiet Luxury" Editorial Design System:** Alternating warm ivory (`#fcfaf7`) & sandstone (`#f5ede4`) sections, 1px antique-gold hairlines, and *Playfair Display* italic typography.
- **Hover Mega-Menu & Smart Search:** Category mega-menus (*Women's*, *Men's*, *Bridal*) with featured masterpiece previews and debounced keyboard-navigable navbar search (`/` shortcut).
- **Editorial Bento Lookbook & "Sale Is Live" Poster:** Interactive 4-card *Shop by Occasion* Bento grid (*Bridal Trousseau*, *Groom Baraat*, *Festive Diwali*, *Reception Drapes*) and Royal Festive Deals countdown.
- **Product Card Hover Magic & Quick View:** Portrait zoom + 2nd-image crossfade on hover, Warm Champagne Shimmer loading skeletons, and `QuickViewModal` with **S / M / L / XL / Bespoke** quick size pills.
- **Product Detail Experience:** *"Complete the Look"* pairing recommendations, verified buyer reviews, restock alerts, and a **Sticky Mobile Buy Bar**.
- **Installable Android & iPhone PWA:** Complete `manifest.webmanifest`, service worker (`sw.js`), 192×192 & 512×512 app icons, iOS `apple-mobile-web-app` tags, iPhone safe-area padding, and a thumb-friendly **Mobile Bottom Navigation Bar**.
- **Weaves of India — Heritage Atlas (`HeritageAtlasPage`):** Interactive SVG India map (`@svg-maps/india`) showcasing regional handloom & couture across 18 Indian states with sliding image carousels, availability badges, and dedicated `CollectionsPage` filtering.
- **Performance & Loading UX:** Route-level code splitting via `React.lazy` + `Suspense` and branded `AtelierPageLoader` transitions (eliminating blank white loading screens).
- **Redesigned Auth & Google Sign-In:** Animated showcase Login & Registration layouts, `react-hook-form` + `zod` validation, instant `VITE_GOOGLE_CLIENT_ID` Google Sign-In rendering with automatic backend retry fallback (`GoogleSignInButton.tsx`), and 8s auth initialization timeout.
- **Security & SEO:** `apiClient.ts` with `XSRF-TOKEN` / `X-XSRF-TOKEN` header support, `Authorization: Bearer` + `HttpOnly` cookie session handling, Google Search Console verification (`sc-domain:siyavastra.in`), and `sitemap.xml` indexing.
- **Ask Siya AI Concierge & Razorpay Checkout:** Floating AI shopping assistant and Razorpay checkout supporting scannable UPI QR (`qrcode.react`), UPI ID (VPA), and server-verified promo codes.

---

## Enterprise Admin Suite

- **Siya Admin BI Analyst:** Floating corner AI assistant with clean markdown rendering, collapsible quick-prompt strip, live metric badges, and a **1/4-Page Maximize** toggle (`50vw × 52vh`).
- **Main Admin & Sub-Admin RBAC:** Permission-filtered navigation tabs, **Create New Admin / Sub-Admin** with 1-click role presets (*Catalog Manager*, *Orders & Logistics*, *Support Agent*, *Marketing & Promos*), granular checkboxes, and **Suspend / Activate** controls.
- **Dynamic Admin Profile Modal:** Displays **Admin Type (`MAIN ADMIN` / `SUB ADMIN`)**, granted permissions, and inline password management.
- **Promotions & Coupons Manager:** Create, pause, activate, and delete `PERCENTAGE` / `FLAT` promo codes live.
- **Bulk Inventory & CSV Import/Export:** Inline bulk stock updates, CSV catalog download, and bulk CSV import.
- **Orders, AWB Tracking, GST Invoices & Refunds:** Stage fulfillment, courier/AWB dispatch tracking, printable GST tax invoices, and return/refund decisions.
- **Cohort Analytics & Security Audit Trail:** Active abandoned carts, repeat-buyer rate, customer LTV, and immutable admin audit logs.

---

## Verification & Testing

```powershell
npm run build
npx vitest run --fileParallelism=false
```

- **Production Build:** `npm run build` (`tsc && vite build`) passed cleanly.
- **Vitest Suite:** Covers Customer flows, Razorpay UPI QR/VPA, Guest Bag, Reviews, Festive Deals, Quiet Luxury UI, Mobile Bottom Nav, Heritage Atlas, Sale Is Live Poster, PWA, Admin AI Analyst, Admin Profile, RBAC, Promotions, Audit Logs, and Cohort Analytics.
