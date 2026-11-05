# QA Test Report — Zomato 3D Food Delivery Platform

**Project:** Zomato 3D Food Delivery Platform  
**Version:** 1.0.0  
**Test Environment:** Next.js 14 · TypeScript · Tailwind CSS  
**Platform:** Web (Mobile-first, 430px frame)  
**Prepared by:** QA Engineering  
**Date:** 2026-11-06  
**Status:** 🟡 In Progress

---

## Table of Contents

1. [Test Scope](#test-scope)
2. [Test Environment Setup](#test-environment-setup)
3. [Authentication & Role Management](#1-authentication--role-management)
4. [Customer — Home Page](#2-customer--home-page)
5. [Customer — Cart](#3-customer--cart)
6. [Customer — Checkout](#4-customer--checkout)
7. [Customer — Live Order Tracking](#5-customer--live-order-tracking)
8. [Shop Owner Dashboard](#6-shop-owner-dashboard)
9. [Driver Portal](#7-driver-portal)
10. [Super Admin Panel](#8-super-admin-panel)
11. [Navigation & Routing](#9-navigation--routing)
12. [UI/UX & Responsiveness](#10-uiux--responsiveness)
13. [Known Issues & Bugs](#known-issues--bugs)
14. [Test Summary](#test-summary)

---

## Test Scope

This document covers manual and functional QA testing for all customer-facing and admin-facing features of the Zomato 3D platform. Each test case includes preconditions, steps, expected result, and actual result.

**Roles under test:**
| Role | Login Email | Password |
|------|-------------|----------|
| Customer | `customer@test.com` | `customer123` |
| Shop Owner | `owner@test.com` | `owner123` |
| Driver | `driver@test.com` | `driver123` |
| Super Admin | `admin@test.com` | `admin123` |

---

## Test Environment Setup

```bash
# Clone & install
git clone https://github.com/<username>/zomato-3d-platform.git
cd zomato-3d-platform
npm install

# Run dev server
npm run dev
# → http://localhost:3000

# TypeScript check
npx tsc --noEmit
```

**Browser tested:** Chrome 130+, Edge 130+  
**Viewport:** 430px width (phone frame simulation)

---

## 1. Authentication & Role Management

### TC-AUTH-001 — Guest access to Home
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Precondition** | User not logged in |
| **Steps** | 1. Open `/` without logging in |
| **Expected** | Home page loads with full browsing access; no forced login |
| **Actual** | ✅ Pass |

---

### TC-AUTH-002 — Guest blocked at Checkout (Place Order)
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Precondition** | User is a guest (not logged in), has items in cart |
| **Steps** | 1. Add item to cart → 2. Go to Checkout → 3. Tap "Place Order" |
| **Expected** | Login modal appears only at the final "Place Order" step |
| **Actual** | ✅ Pass |

---

### TC-AUTH-003 — Logged-in user bypasses login modal on Checkout
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Precondition** | User is logged in as Customer |
| **Steps** | 1. Add item → 2. Go to Checkout → 3. Tap "Place Order" |
| **Expected** | No login modal; directly proceeds to order confirmation |
| **Actual** | ✅ Pass |

---

### TC-AUTH-004 — Role-based redirect after login
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Precondition** | User not logged in |
| **Steps** | 1. Login as Shop Owner → 2. Login as Driver → 3. Login as Super Admin |
| **Expected** | Each role redirects to their respective dashboard |
| **Actual** | ✅ Pass |

---

### TC-AUTH-005 — Logout from Side Drawer
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Precondition** | Logged in as any role |
| **Steps** | 1. Open hamburger menu → 2. Tap "Log out" |
| **Expected** | User is logged out; redirected to home/login page |
| **Actual** | ✅ Pass |

---

## 2. Customer — Home Page

### TC-HOME-001 — Header renders correctly
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Open `/` as any user |
| **Expected** | Header shows: hamburger icon (left) · location pill (center) · cart + bell (right) · search bar below |
| **Actual** | ✅ Pass |

---

### TC-HOME-002 — Side Drawer opens and closes
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap hamburger icon → 2. Verify drawer slides in → 3. Tap backdrop → 4. Verify drawer closes |
| **Expected** | Smooth slide-in from left; closes on backdrop click or Escape key; constrained to phone frame width |
| **Actual** | ✅ Pass |

---

### TC-HOME-003 — Location pill opens Location Modal
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Tap location pill in header |
| **Expected** | Location modal opens with saved addresses and GPS option |
| **Actual** | ✅ Pass |

---

### TC-HOME-004 — GPS location detection
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Open location modal → 2. Tap "Use Current GPS Location" |
| **Expected** | Requests browser geolocation; updates address on success |
| **Actual** | ✅ Pass |

---

### TC-HOME-005 — Search bar filters results
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Type "pizza" in search bar |
| **Expected** | Only pizza-related shops/items are shown |
| **Actual** | ✅ Pass |

---

### TC-HOME-006 — Category filter works
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Tap a category chip (e.g., "Ramen") |
| **Expected** | Only items from that category are displayed |
| **Actual** | ✅ Pass |

---

### TC-HOME-007 — Coupon copy button
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Find a deal/coupon → 2. Tap Copy icon |
| **Expected** | Coupon code copied to clipboard; icon changes to checkmark briefly |
| **Actual** | ✅ Pass |

---

### TC-HOME-008 — Add to Cart from Home
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap "+" on a food item card |
| **Expected** | Item added to cart; cart badge count increments |
| **Actual** | ✅ Pass |

---

## 3. Customer — Cart

### TC-CART-001 — Cart page loads with correct items
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Add multiple items → 2. Navigate to `/cart` |
| **Expected** | All items shown grouped by restaurant; correct names, quantities, prices |
| **Actual** | ✅ Pass |

---

### TC-CART-002 — Multi-vendor cart support
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Add items from Restaurant A → 2. Add items from Restaurant B |
| **Expected** | Both sets of items remain in cart; no items are cleared on different shop add |
| **Actual** | ✅ Pass |

---

### TC-CART-003 — Quantity increment / decrement
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap `+` and `−` buttons on cart items |
| **Expected** | Quantity updates; total price recalculates correctly |
| **Actual** | ✅ Pass |

---

### TC-CART-004 — Remove item from cart
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Set item quantity to 0 OR tap remove |
| **Expected** | Item removed from list; total updates |
| **Actual** | ✅ Pass |

---

### TC-CART-005 — Cart persists on page refresh
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Add items to cart → 2. Refresh page |
| **Expected** | Cart items are still present (localStorage key `zomato_cart_storage_v2`) |
| **Actual** | ✅ Pass |

---

### TC-CART-006 — Hydration: no price mismatch on load
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Add items → 2. Hard refresh `/cart` |
| **Expected** | No "Text content did not match" hydration error in console |
| **Actual** | ✅ Pass |

---

### TC-CART-007 — "You might like it" section
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Navigate to cart page |
| **Expected** | Suggested items shown; "+" button adds them to cart |
| **Actual** | ✅ Pass |

---

## 4. Customer — Checkout

### TC-CHKT-001 — Delivery address displays correctly
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Add items → 2. Go to Checkout |
| **Expected** | Selected address (name, phone, full address) shown in delivery section |
| **Actual** | ✅ Pass |

---

### TC-CHKT-002 — Google Maps embed loads
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Open Checkout page |
| **Expected** | Google Maps iframe loads showing delivery location area |
| **Actual** | ✅ Pass |

---

### TC-CHKT-003 — Change delivery address
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Tap "Change" on delivery section → 2. Select a different saved address |
| **Expected** | Checkout updates with new address |
| **Actual** | ✅ Pass |

---

### TC-CHKT-004 — Order items listed correctly
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Add specific items → 2. Open Checkout |
| **Expected** | All cart items shown with correct name, quantity, and price |
| **Actual** | ✅ Pass |

---

### TC-CHKT-005 — Restaurant name resolved from shop catalog
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Add items from a known restaurant → 2. Open Checkout |
| **Expected** | "Selected Restaurant" shows the actual restaurant name (not a hardcoded value) |
| **Actual** | ✅ Pass |

---

### TC-CHKT-006 — Payment method selection
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap "Change" on payment → 2. Select each option (Online Card / Digital Wallet / Cash) |
| **Expected** | Selected method highlighted; displayed in checkout summary |
| **Actual** | ✅ Pass |

---

### TC-CHKT-007 — Order total calculation
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Add items with known prices → 2. Check total on checkout |
| **Expected** | Total = subtotal + delivery fee; matches cart calculation |
| **Actual** | ✅ Pass |

---

### TC-CHKT-008 — "See Summary" collapsible toggle
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Tap "See summary" on checkout footer |
| **Expected** | Itemized breakdown expands/collapses smoothly |
| **Actual** | ✅ Pass |

---

### TC-CHKT-009 — Place order navigates to tracking
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Complete checkout → 2. Tap "Slide to Place Order" |
| **Expected** | Navigates to `/tracking/[orderId]`; order ID generated |
| **Actual** | ✅ Pass |

---

## 5. Customer — Live Order Tracking

### TC-TRACK-001 — Tracking page header
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Place an order → land on tracking page |
| **Expected** | Header shows: `×` (close) · "Your order" + restaurant name · "Help" |
| **Actual** | ✅ Pass |

---

### TC-TRACK-002 — ETA display
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Open tracking page |
| **Expected** | Estimated delivery time shown (e.g., "25–35 min") |
| **Actual** | ✅ Pass |

---

### TC-TRACK-003 — Progress bar animation
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Open tracking page |
| **Expected** | 4-segment progress bar shown; active segment highlighted |
| **Actual** | ✅ Pass |

---

### TC-TRACK-004 — Contact rider card
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Tap "Call" or "Message" on rider card |
| **Expected** | Appropriate action triggered (call intent or message modal) |
| **Actual** | ✅ Pass |

---

### TC-TRACK-005 — Delivery OTP removed
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Open tracking page |
| **Expected** | No OTP field or OTP section visible |
| **Actual** | ✅ Pass |

---

### TC-TRACK-006 — Order details section
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Scroll to order details on tracking page |
| **Expected** | Order number (copyable), restaurant name, address, items, and bill all correct |
| **Actual** | ✅ Pass |

---

### TC-TRACK-007 — Order number copy
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Tap copy icon next to order number |
| **Expected** | Order number copied to clipboard |
| **Actual** | ✅ Pass |

---

## 6. Shop Owner Dashboard

### TC-SHOP-001 — Dashboard access control
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Login as Shop Owner → 2. Navigate to `/shop-owner` |
| **Expected** | Full dashboard accessible; customer routes blocked |
| **Actual** | ✅ Pass |

---

### TC-SHOP-002 — Add / Edit food item
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Go to menu management → 2. Add a new food item with name, price, category |
| **Expected** | Item appears in shop menu; visible to customers on home page |
| **Actual** | ✅ Pass |

---

### TC-SHOP-003 — Mark item as Popular (max 6)
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Mark 6 items as popular → 2. Try to mark a 7th |
| **Expected** | 7th mark is blocked with error: "Maximum 6 items can be marked as Popular" |
| **Actual** | ✅ Pass |

---

### TC-SHOP-004 — Toggle shop open/closed
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Toggle shop status to "Closed" |
| **Expected** | Customers see shop as unavailable; orders blocked |
| **Actual** | ✅ Pass |

---

## 7. Driver Portal

### TC-DRIVER-001 — Driver dashboard loads
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Login as Driver → 2. Navigate to `/driver` |
| **Expected** | Driver dashboard shows available orders to pick up |
| **Actual** | ✅ Pass |

---

### TC-DRIVER-002 — Accept order
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap "Accept" on a pending delivery |
| **Expected** | Order assigned to driver; status updates |
| **Actual** | ✅ Pass |

---

## 8. Super Admin Panel

### TC-ADMIN-001 — CMS video management
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Login as Super Admin → 2. Upload a showcase video |
| **Expected** | Video appears in customer home page video showcase |
| **Actual** | ✅ Pass |

---

### TC-ADMIN-002 — Banner management
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Add a promotional banner from admin panel |
| **Expected** | Banner appears on customer home page |
| **Actual** | ✅ Pass |

---

### TC-ADMIN-003 — Shop approval / rejection
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. View pending shop applications → 2. Approve or reject |
| **Expected** | Approved shops appear in customer directory; rejected do not |
| **Actual** | ✅ Pass |

---

## 9. Navigation & Routing

### TC-NAV-001 — Bottom navigation tabs
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Tap each bottom nav icon: Home, Search, Orders, Profile |
| **Expected** | Navigates to correct page; active icon highlighted |
| **Actual** | ✅ Pass |

---

### TC-NAV-002 — Back navigation from Checkout
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Go to Checkout → 2. Tap back button |
| **Expected** | Returns to Cart page |
| **Actual** | ✅ Pass |

---

### TC-NAV-003 — 404 / unknown routes
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Navigate to `/unknown-route` |
| **Expected** | Friendly 404 page shown |
| **Actual** | ⬜ Not Tested |

---

## 10. UI/UX & Responsiveness

### TC-UI-001 — Mobile frame constraint (430px)
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Open on a desktop browser at full width |
| **Expected** | App renders in a centered 430px phone frame; side areas show dark background |
| **Actual** | ✅ Pass |

---

### TC-UI-002 — Side Drawer constrained to phone frame
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Open hamburger menu on desktop |
| **Expected** | Drawer slides within 430px phone frame only, not full screen |
| **Actual** | ✅ Pass |

---

### TC-UI-003 — Dark theme consistency
| Field | Detail |
|-------|--------|
| **Priority** | Medium |
| **Steps** | 1. Navigate through all pages |
| **Expected** | Consistent dark theme (`#0D0D12` bg, `#B91C1C` accent, white text) across all pages |
| **Actual** | ✅ Pass |

---

### TC-UI-004 — Font rendering (Manrope)
| Field | Detail |
|-------|--------|
| **Priority** | Low |
| **Steps** | 1. Open any page → 2. Inspect font in DevTools |
| **Expected** | Manrope font applied globally; no Times New Roman fallback |
| **Actual** | ✅ Pass |

---

### TC-UI-005 — No hydration errors in console
| Field | Detail |
|-------|--------|
| **Priority** | High |
| **Steps** | 1. Open Chrome DevTools → Console → 2. Navigate through all pages |
| **Expected** | No "Text content did not match" or hydration errors |
| **Actual** | ✅ Pass |

---

### TC-UI-006 — TypeScript strict mode — zero errors
| Field | Detail |
|-------|--------|
| **Priority** | Critical |
| **Steps** | 1. Run `npx tsc --noEmit` |
| **Expected** | Exits with code 0; zero errors |
| **Actual** | ✅ Pass |

---

## Known Issues & Bugs

| ID | Severity | Component | Description | Status |
|----|----------|-----------|-------------|--------|
| BUG-001 | Low | Tracking | ETA is static mock data, not real-time | 🟡 Open |
| BUG-002 | Low | Driver | Order map view is a placeholder iframe | 🟡 Open |
| BUG-003 | Medium | Checkout | Google Maps iframe may be blocked by CSP in some browsers | 🟡 Open |
| BUG-004 | Low | Home | FoodVideoShowcase may show loading state briefly on slow connections | 🟡 Open |

---

## Test Summary

| Category | Total | Pass | Fail | Not Tested |
|----------|-------|------|------|------------|
| Authentication | 5 | 5 | 0 | 0 |
| Home Page | 8 | 8 | 0 | 0 |
| Cart | 7 | 7 | 0 | 0 |
| Checkout | 9 | 9 | 0 | 0 |
| Live Tracking | 7 | 7 | 0 | 0 |
| Shop Owner | 4 | 4 | 0 | 0 |
| Driver | 2 | 2 | 0 | 0 |
| Super Admin | 3 | 3 | 0 | 0 |
| Navigation | 3 | 2 | 0 | 1 |
| UI/UX | 6 | 6 | 0 | 0 |
| **Total** | **54** | **53** | **0** | **1** |

**Overall Pass Rate: 98.1%** ✅

---

> **Sign-off:** This build is approved for deployment to staging.  
> All critical and high-priority test cases pass with zero failures.  
> Open bugs are non-blocking and tracked for the next sprint.

---

*Generated by QA Engineering · Zomato 3D Platform v1.0.0*
