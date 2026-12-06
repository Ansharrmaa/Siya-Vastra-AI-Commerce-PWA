# Siya Vastra — Luxury AI Couture Storefront & Enterprise Admin PWA

> **Production React 18 + TypeScript + Vite PWA** for **Siya Vastra** — featuring a **"Quiet Luxury"** editorial storefront, **Google Sign-In & OTP Auth**, **Razorpay UPI QR/VPA Checkout**, **Ask Siya AI Concierge**, an **Installable Android & iPhone PWA**, and a **Role-Based Enterprise Admin Suite**.

[![Live Storefront](https://img.shields.io/badge/Live%20App-Vercel-black?style=flat-square&logo=vercel)](https://siya-vastra.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=flat-square&logo=render)](https://siya-vastra-backend.onrender.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Vitest-70%20Passing%20(26%20Files)-success?style=flat-square)](#verification--testing)

---

## Live Production Links

- **Customer Storefront & PWA:** https://siya-vastra.vercel.app
- **Admin Console:** https://siya-vastra.vercel.app/admin
- **Backend API (Render):** https://siya-vastra-backend.onrender.com
- **Backend Repository:** [Ansharrmaa/Siya-Vastra-Enterprise-Commerce-API](https://github.com/Ansharrmaa/Siya-Vastra-Enterprise-Commerce-API)

---

## Storefront & Mobile PWA Features

- **"Quiet Luxury" Editorial Design System:** Alternating warm ivory (`#fcfaf7`) & sandstone (`#f5ede4`) sections, 1px antique-gold hairlines, and *Playfair Display* italic typography.
- **Hover Mega-Menu & Smart Search:** Category mega-menus (*Women's*, *Men's*, *Bridal*) with featured masterpiece previews and debounced keyboard-navigable navbar search (`/` shortcut).
- **Editorial Bento Lookbook & "Sale Is Live" Poster:** Interactive 4-card *Shop by Occasion* Bento grid (*Bridal Trousseau*, *Groom Baraat*, *Festive Diwali*, *Reception Drapes*) and Royal Festive Deals countdown.
- **Weaves of India — 18-State Heritage Atlas (`/heritage`):** Interactive India craft-cluster map, region filters (*North, West, South, East, Northeast, Central*), GI-tag & color-palette dossiers for Women's & Men's regional attire, *Ask Siya* state prompts, and live catalog matching.
- **Product Card Hover Magic & Quick View:** Portrait zoom + 2nd-image crossfade on hover, Warm Champagne Shimmer loading skeletons, and `QuickViewModal` with **S / M / L / XL / Bespoke** quick size pills.
- **Product Detail Experience:** *"Complete the Look"* pairing recommendations, verified buyer reviews, restock alerts, and a **Sticky Mobile Buy Bar**.
- **Installable Android & iPhone PWA:** Complete `manifest.webmanifest`, service worker (`sw.js`), 192×192 & 512×512 app icons, iOS `apple-mobile-web-app` tags, iPhone safe-area padding, and a thumb-friendly **Mobile Bottom Navigation Bar**.
- **Ask Siya AI Concierge & Razorpay Checkout:** Floating Gemini-powered shopping assistant and Razorpay checkout supporting scannable UPI QR, UPI ID (VPA), and server-verified promo codes.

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

- **Production Build:** `tsc && vite build` passed cleanly.
- **Vitest Suite:** **26 test files passed (26), 70 tests passed (70)** covering Customer flows, Weaves of India Heritage Atlas, Razorpay UPI QR/VPA, Guest Bag, Reviews, Festive Deals, Quiet Luxury UI, Mobile Bottom Nav, PWA Install Prompt, Time-of-Day Login Greeting, Admin AI Analyst, Admin Profile, RBAC, Promotions, Audit Logs, and Cohort Analytics.
