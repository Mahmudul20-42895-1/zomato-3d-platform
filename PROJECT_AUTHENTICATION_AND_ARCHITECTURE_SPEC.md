# ZOMATO — Multi-Vendor Food Ordering & Delivery Platform
## Complete Architecture, Authentication & Role Governance Specification

---

## 1. Project Overview & Architectural Boundaries

**ZOMATO** is a modern, high-performance, multi-vendor food ordering and delivery ecosystem connecting **Customers**, **Food Shop Owners**, and **Delivery Partners** under centralized governance controlled by a **Super Admin**.

The platform is strictly architected into **FOUR SEPARATE INTERFACES** governed by **TWO DISTINCT RESPONSIVE PARADIGMS**:

| Interface | Target Audience | Responsive Strategy | Primary Resolution | Access Control |
| :--- | :--- | :--- | :--- | :--- |
| **Interface 1: Customer** | End diners & food lovers | **Mobile-First** | 360px–430px (centered shell on desktop) | Guest browsing & carting; **Account required before checkout** |
| **Interface 2: Delivery Partner** | Dispatch couriers / riders | **Mobile-First** | 360px–430px (full-height driver radar) | Strict Courier KYC & vehicle registration required |
| **Interface 3: Shop Owner** | Restaurant owners & chefs | **Desktop-First** | 1280px–1920px (260px sidebar + dispatch panels) | Strict Merchant account required; **Customers blocked** |
| **Interface 4: Super Admin** | Platform governors & auditors | **Desktop-First** | 1280px–1920px (executive governance console) | Strict **Admin ID** & **Master Password** gatekeeper |

> **IMPORTANT**: The four interfaces operate under complete separation of concern. There is **NO global toolbar** allowing users to switch roles arbitrarily. Customers cannot access merchant or admin consoles.

---

## 2. UI Cleaning & Removal of Marked Elements

In compliance with user review instructions, all unwanted developer elements and cluttering overlays were eliminated:

1. **Global Interface Switcher Bar Removed**:
   * Removed `<InterfaceSwitcher />` from `src/app/layout.tsx`.
   * Eliminated the top navigation bar showing `ZOMATO 3D v2.0`, `Active Interface Switcher`, and arbitrary role buttons.
2. **Hero Video Overlays & Badges Removed**:
   * Removed `# SIGNATURE GOURMET` badge floating above the video.
   * Removed `Clip 1 / Clip 2` buttons from the customer hero section.
   * Removed `# CINEMATIC LIVE CLIP` overlay badge inside `FoodVideoShowcase.tsx`.
   * Result: The 4K cinematic burger video (`/videos/burger_showcase.mp4`) renders clean, immersive, and uninterrupted with smooth looped playback, ambient sound toggle, and ambient glow.

---

## 3. Real Food Video Showcase & Dynamic Discount Banner CMS

### A. Customer Homepage Hero
* **4K Cinematic Video Player**: Integrated high-definition burger clip with autoplay, loop, tap-to-pause, mute toggle, and ambient lighting glow.
* **Instant Customizer**: Tapping "Order Now" launches the live customizer modal allowing customers to select portion sizes, extra cheddar/sauces, remove ingredients, and see real-time price updates.

### B. Dedicated Discount Banner Section
* Positioned directly beneath the video showcase.
* Displays promotional cards with rich gradient backdrops, discount badges (e.g. `50% OFF`, `$5.00 OFF`), and one-tap copyable coupon pills (`CYBER50`, `WELCOME50`, `FEAST20`).
* Tapping any coupon code automatically copies it to the clipboard and applies the discount to the active Cart.

### C. Super Admin CMS Control Panel (`/super-admin/cms`)
The Super Admin has complete CRUD authority over both homepage sections:
* **Showcase Videos Manager**:
  * **Direct Device Video Upload**: Choose or drag-and-drop any video file (`.mp4`, `.webm`, `.mov`) directly from your computer or phone. Handled by `/api/upload-video`, saves to `public/videos/`, and displays an instant live video preview player with file size and active playback controls.
  * Add new showcase videos (Title, Price, Discount Price, Video Upload / Asset Path, Badge Tag, Linked Dish ID).
  * Edit existing videos and upload replacement video files.
  * Delete videos from the library.
  * **"Set as Live Hero"**: 1-click toggle to feature any video as the primary clip on the mobile app home screen.
  * Real-time hover preview directly inside the admin panel.
* **Discount Banners Manager**:
  * Add new discount banners (Title, Subtitle, Badge Tag, Discount Tag, Coupon Code, Theme Gradient Picker, Artwork Image URL).
  * Edit banner contents and promo terms.
  * Delete banners.
  * **Active / Inactive Toggle Switch**: Instantly show or hide any banner on the customer mobile app carousel.

---

## 4. Multi-Role Authentication & Security Architecture

### A. Core Validation Rules & Duplicate Protection
* **Strict Duplicate Checking**:
  * During registration on any portal, the system normalizes email (`email.trim().toLowerCase()`) and phone digits (`phone.replace(/\D/g, '')`).
  * If either the email or phone number matches an existing account in the persistent user repository, registration is immediately blocked.
  * **Exact System Error Display**:
    `Account Already set . Please Log In`
  * A 1-click button allows the user to switch to the Log In tab with their credentials pre-filled.

* **Order History & State Persistence**:
  * When a user creates an account, it is saved to persistent storage (`localStorage` via Zustand).
  * When logging in with their registered **Email OR Phone Number** and **Password**:
    * Session credentials are authenticated.
    * Their unique `userId` is restored.
    * In `/orders`, their complete order history, past receipts, delivery status, and review submissions are fully restored.
    * In `/profile`, their profile details and saved delivery addresses are preserved.

---

### B. Interface-by-Interface Authentication Breakdown

#### 1. Customer Authentication (`CustomerAuthModal.tsx`)
* **Guest Privileges**: Customers can browse nearby shops, explore dishes, customize burgers/pizzas, and add items to cart freely without logging in.
* **Purchase Barrier**: An account is mandatory before checkout. If an unauthenticated guest clicks "Proceed to Checkout" or navigates to `/checkout`, `CustomerAuthModal` intercepts the action.
* **Log In Tab**: Sign in with registered Email or Phone + Password.
* **Create Account Tab**: Full Name, Email, Phone, Password. Enforces duplicate check (`"Account Already set . Please Log In"`).

#### 2. Shop Owner Gatekeeper (`ShopAuthGate.tsx`)
* Customers cannot access the merchant portal (`/shop-admin`).
* If not authenticated as `SHOP_OWNER`, the console is locked and renders `ShopAuthGate`.
* **Registration Form**: Full Name, Business Email, Phone Number, Password (min 6 chars), Restaurant Name, Cuisine Tags, Street Address, City.
* On register, creates the merchant profile, assigns role `SHOP_OWNER`, and launches the management console.
* **Login Form**: Email or Phone + Password. Customer accounts attempting to sign in here receive an explicit access denied error.
* Logout button in the header cleanly terminates the merchant session.

#### 3. Super Admin Security Gate (`SuperAdminAuthGate.tsx`)
* High-security gate guarding all `/super-admin/*` routes.
* Requires **Super Admin ID or Email** and **Master Password**.
* Only authorized Super Admin credentials grant access to platform take-rate settings, shop/driver approvals, audit logs, and global CMS.
* Logout button in the admin header ends the session.

#### 4. Delivery Partner Gatekeeper (`DriverAuthGate.tsx`)
* Mobile courier gate guarding `/driver/*`.
* **Registration Form**: Full Name, Email, Phone, Password, Vehicle Type (`Motorcycle`, `Electric Scooter`, `Bicycle`, `Car`), Vehicle License Plate, City.
* On register, creates the partner account, assigns role `DELIVERY_PARTNER`, and unlocks the driver radar, incoming request simulation, and OTP delivery confirmation.
* Logout button on the driver profile terminates the courier session.

---

## 5. Pre-Configured Demo Credentials

For testing and demonstration, the following pre-configured accounts are active in the system:

| Role | Identifier (Email / Phone / Admin ID) | Password | Target Interface |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@zomato3d.com` or `+1 (555) 234-5678` | `customer123password` | `http://localhost:3000/` |
| **Shop Owner** | `burger@thetheory.com` or `+1 (555) 987-6543` | `shop123password` | `http://localhost:3000/shop-admin` |
| **Delivery Partner** | `alex.rivera@delivery.com` or `+1 (555) 345-6789` | `driver123password` | `http://localhost:3000/driver` |
| **Super Admin** | `ADMIN007` (or `superadmin@zomato3d.com`) | `admin123password` | `http://localhost:3000/super-admin` |

---

## 6. Verification & Build Status

* **TypeScript Type Checking**: `npx tsc --noEmit` exits with code `0` (Zero errors).
* **Next.js Production Build**: All 28 routes compiled successfully.
* **Server Verification**:
  * Customer App (`/`): `HTTP 200 OK`
  * Shop Admin Console (`/shop-admin`): `HTTP 200 OK` (Protected by `ShopAuthGate`)
  * Super Admin Console (`/super-admin`): `HTTP 200 OK` (Protected by `SuperAdminAuthGate`)
  * Delivery Partner App (`/driver`): `HTTP 200 OK` (Protected by `DriverAuthGate`)

---

## 7. How to Run Locally

```powershell
# Navigate to project directory
cd C:\Users\User\.gemini\antigravity\scratch\zomato-3d-platform

# Start development server
npm run dev
```

* Open `http://localhost:3000` to experience the Customer Mobile App.
* Open `http://localhost:3000/shop-admin` to test Shop Owner Registration & Login.
* Open `http://localhost:3000/super-admin` to test Master Admin ID authentication.
* Open `http://localhost:3000/driver` to test Courier Partner registration & radar.
