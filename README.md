# Zomato 3D — Multi-Vendor Food Ordering & Delivery Platform

A futuristic, mobile-first multi-role food delivery platform built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**, featuring three dedicated applications plus a Super Admin portal.

---

## Applications Overview

| Application | Route | Description |
|-------------|-------|-------------|
| **Customer App** | `/` | Browse kitchens, 3D/video food showcases, multi-vendor cart, checkout & live order tracking |
| **Shop Owner Dashboard** | `/shop-admin` | Kitchen analytics, live Kanban order board, menu & media management |
| **Rider / Driver App** | `/driver` | Online/offline toggle, active delivery tracking, trip settlements & earnings wallet |
| **Super Admin Panel** | `/super-admin` | Platform-wide CMS, shop approvals, users, drivers & audit logs |

---

## Screenshots

### 1. Customer App (`screenshots/customer/`)

| Home | Explore Kitchens | Cart |
|------|------------------|------|
| ![Customer Home](screenshots/customer/home.png) | ![Customer Explore](screenshots/customer/explore.png) | ![Customer Cart](screenshots/customer/cart.png) |

---

### 2. Shop Owner Dashboard (`screenshots/shop-owner/`)

| Main Dashboard | Live Orders (Kanban) | Menu & Media |
|----------------|----------------------|--------------|
| ![Shop Owner Dashboard](screenshots/shop-owner/dashboard.png) | ![Shop Owner Orders](screenshots/shop-owner/orders.png) | ![Shop Owner Menu](screenshots/shop-owner/menu.png) |

---

### 3. Rider / Driver App (`screenshots/rider/`)

| Rider Dashboard | Earnings & Payouts |
|-----------------|--------------------|
| ![Rider Dashboard](screenshots/rider/dashboard.png) | ![Rider Earnings](screenshots/rider/earnings.png) |

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Documentation

- [QA Test Report](QA_TEST_REPORT.md)
- [Authentication & Architecture Spec](PROJECT_AUTHENTICATION_AND_ARCHITECTURE_SPEC.md)
