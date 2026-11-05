'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CartItem,
  Address,
  User,
  Order,
  UserRole,
  OrderStatus,
  ShowcaseVideo,
  CMSBanner,
  Shop,
  FoodItem,
  FoodCategory,
  FoodAddonGroup,
  GalleryMediaItem,
  DaySchedule
} from '@/types';
import {
  MOCK_USERS,
  MOCK_ADDRESSES,
  MOCK_ACTIVE_ORDER,
  MOCK_FOODS,
  MOCK_SHOWCASE_VIDEOS,
  MOCK_CMS_BANNERS,
  MOCK_SHOPS,
  MOCK_CATEGORIES,
  MOCK_ADDON_GROUPS
} from '../mock-data';

// ==========================================
// 1. AUTH STORE & SECURE ROLE REPOSITORY
// ==========================================
export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  shopName?: string;
  shopSlug?: string;
  vehicleType?: string;
  vehicleNumber?: string;
}

interface AuthState {
  users: User[];
  currentUser: User | null;
  isAuthenticated: boolean;
  registerUser: (payload: RegisterPayload) => { success: boolean; message: string; user?: User };
  loginUser: (
    identifier: string,
    password: string,
    requiredRole?: UserRole
  ) => { success: boolean; message: string; user?: User };
  superAdminLogin: (
    adminIdOrEmail: string,
    password: string
  ) => { success: boolean; message: string; user?: User };
  logout: () => void;
  setRole: (role: UserRole) => void;
  loginAs: (user: User) => void;
  updateProfile: (updated: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: MOCK_USERS,
      currentUser: null, // Starts as guest unless logged in
      isAuthenticated: false,

      registerUser: (payload) => {
        const cleanEmail = payload.email.trim().toLowerCase();
        const cleanPhoneDigits = payload.phone.trim().replace(/\D/g, '');
        const { users } = get();

        // 1. Strict Duplicate Check: Email or Phone already registered
        const alreadyExists = users.some((u) => {
          const uEmail = u.email.trim().toLowerCase();
          const uPhoneDigits = u.phone ? u.phone.trim().replace(/\D/g, '') : '';
          const matchEmail = uEmail === cleanEmail;
          const matchPhone = cleanPhoneDigits.length >= 7 && uPhoneDigits === cleanPhoneDigits;
          return matchEmail || matchPhone;
        });

        if (alreadyExists) {
          // Exact error string as instructed by the user
          return {
            success: false,
            message: 'Account Already set . Please Log In',
          };
        }

        // 2. Create and persist new user
        const newId = 'user_' + payload.role.toLowerCase() + '_' + Date.now();
        const newUser: User = {
          id: newId,
          email: cleanEmail,
          phone: payload.phone.trim(),
          password: payload.password,
          role: payload.role,
          fullName: payload.fullName.trim(),
          avatarUrl:
            payload.role === 'SHOP_OWNER'
              ? 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150'
              : payload.role === 'DELIVERY_PARTNER'
              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
              : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          isVerified: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          shopName: payload.shopName,
          shopSlug: payload.shopSlug,
          vehicleType: payload.vehicleType,
          vehicleNumber: payload.vehicleNumber,
        };

        const updatedUsers = [newUser, ...users];
        set({
          users: updatedUsers,
          currentUser: newUser,
          isAuthenticated: true,
        });

        return {
          success: true,
          message: 'Account created successfully!',
          user: newUser,
        };
      },

      loginUser: (identifier, password, requiredRole) => {
        const cleanId = identifier.trim().toLowerCase();
        const cleanDigits = identifier.trim().replace(/\D/g, '');
        const { users } = get();

        // Find user by Email, Phone digits, or Admin ID
        const matched = users.find((u) => {
          const uEmail = u.email.trim().toLowerCase();
          const uPhoneDigits = u.phone ? u.phone.trim().replace(/\D/g, '') : '';
          const uAdminId = u.adminId ? u.adminId.trim().toLowerCase() : '';

          const matchEmail = uEmail === cleanId;
          const matchAdminId = uAdminId && uAdminId === cleanId;
          const matchPhone = cleanDigits.length >= 7 && uPhoneDigits === cleanDigits;

          return matchEmail || matchAdminId || matchPhone;
        });

        if (!matched) {
          return {
            success: false,
            message: 'Account not found. Please register or check your credentials.',
          };
        }

        if (matched.password !== password) {
          return {
            success: false,
            message: 'Incorrect password. Please try again.',
          };
        }

        if (requiredRole && matched.role !== requiredRole) {
          return {
            success: false,
            message: `Access denied. This account has role "${matched.role}", but role "${requiredRole}" is required here.`,
          };
        }

        set({
          currentUser: matched,
          isAuthenticated: true,
        });

        return {
          success: true,
          message: `Welcome back, ${matched.fullName}!`,
          user: matched,
        };
      },

      superAdminLogin: (adminIdOrEmail, password) => {
        return get().loginUser(adminIdOrEmail, password, 'SUPER_ADMIN');
      },

      logout: () => {
        set({
          currentUser: null,
          isAuthenticated: false,
        });
      },

      setRole: (role) => {
        const { users } = get();
        const found = users.find((u) => u.role === role) || users[0];
        set({ currentUser: found, isAuthenticated: true });
      },

      loginAs: (user) => {
        set({ currentUser: user, isAuthenticated: true });
      },

      updateProfile: (updated) => {
        const { currentUser, users } = get();
        if (!currentUser) return;
        const modified = { ...currentUser, ...updated };
        const updatedUsers = users.map((u) => (u.id === currentUser.id ? modified : u));
        set({
          currentUser: modified,
          users: updatedUsers,
        });
      },
    }),
    { name: 'zomato_auth_storage' }
  )
);

// ==========================================
// 2. LOCATION STORE & ADDRESS SELECTOR
// ==========================================
interface LocationState {
  selectedAddress: Address;
  addresses: Address[];
  isDetectingGPS: boolean;
  currentCoordinates: { lat: number; lng: number };
  setSelectedAddress: (address: Address) => void;
  addAddress: (address: Address) => void;
  detectCurrentGPS: () => Promise<void>;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      selectedAddress: MOCK_ADDRESSES[0],
      addresses: MOCK_ADDRESSES,
      isDetectingGPS: false,
      currentCoordinates: { lat: 40.7198, lng: -74.0089 },
      setSelectedAddress: (address) => set({ selectedAddress: address }),
      addAddress: (address) =>
        set((state) => ({
          addresses: [address, ...state.addresses],
          selectedAddress: address,
        })),
      detectCurrentGPS: async () => {
        set({ isDetectingGPS: true });
        // Simulating high precision GPS lock
        await new Promise((res) => setTimeout(res, 800));
        set({
          isDetectingGPS: false,
          currentCoordinates: { lat: 40.7223, lng: -73.9987 },
          selectedAddress: {
            id: 'addr_gps_live',
            userId: 'user_cust_1',
            type: 'Other',
            fullName: 'Sophia Martinez',
            phone: '+1 (555) 234-5678',
            city: 'New York',
            area: 'Soho District (GPS Auto-detected)',
            completeAddress: 'Broadway & Prince St, New York, NY 10012',
            latitude: 40.7223,
            longitude: -73.9987,
            isDefault: false,
          },
        });
      },
    }),
    { name: 'zomato_location_storage' }
  )
);

// ==========================================
// 3. CART STORE
// ==========================================
interface CartState {
  items: CartItem[];
  shopId: string | null;
  shopName: string | null;
  couponCode: string | null;
  discountAmount: number;
  deliveryFee: number;
  platformFee: number;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
  subtotal: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [
        {
          id: 'cart_init_1',
          foodItem: MOCK_FOODS[0],
          quantity: 1,
          selectedSize: 'Regular Double (200g)',
          customizations: [
            {
              groupId: 'addon_cheese',
              groupName: 'Extra Cheese & Sauces',
              optionId: 'opt_c1',
              optionName: 'Extra Melted Smoked Cheddar',
              price: 2.00,
            },
          ],
          removedIngredients: ['Caramelized Onion'],
          specialInstructions: 'Extra napkins please!',
          unitPrice: 17.99,
          totalPrice: 17.99,
        },
      ],
      shopId: 'shop_1',
      shopName: 'The Burger Theory & Co.',
      couponCode: 'WELCOME50',
      discountAmount: 5.00,
      deliveryFee: 2.99,
      platformFee: 1.00,

      addItem: (newItem) => {
        const id = 'ci_' + Math.random().toString(36).substring(2, 9);
        const { items } = get();

        // Resolve real restaurant name
        const shop = MOCK_SHOPS.find((s) => s.id === newItem.foodItem.shopId);
        const resolvedName = shop ? shop.name : (newItem.foodItem.shopId === 'shop_2' ? 'Fire & Slice Artisanal Pizzeria' : 'The Burger Theory & Co.');

        // Multi-vendor cart: always append, update shopId and shopName
        set({
          items: [...items, { ...newItem, id }],
          shopId: newItem.foodItem.shopId,
          shopName: resolvedName,
        });
      },

      removeItem: (itemId) => {
        const remaining = get().items.filter((i) => i.id !== itemId);
        const nextShopId = remaining.length === 0 ? null : remaining[remaining.length - 1].foodItem.shopId;
        const nextShop = nextShopId ? MOCK_SHOPS.find((s) => s.id === nextShopId) : null;
        set({
          items: remaining,
          shopId: nextShopId,
          shopName: remaining.length === 0 ? null : (nextShop ? nextShop.name : get().shopName),
        });
      },

      updateQuantity: (itemId, delta) => {
        const updated = get()
          .items.map((i) => {
            if (i.id === itemId) {
              const newQ = i.quantity + delta;
              if (newQ <= 0) return null;
              return {
                ...i,
                quantity: newQ,
                totalPrice: Number((i.unitPrice * newQ).toFixed(2)),
              };
            }
            return i;
          })
          .filter(Boolean) as CartItem[];

        set({
          items: updated,
          shopId: updated.length === 0 ? null : get().shopId,
        });
      },

      applyCoupon: (code) => {
        const upper = code.trim().toUpperCase();
        if (upper === 'WELCOME50' || upper === 'CYBER50') {
          const discount = 5.00;
          set({ couponCode: upper, discountAmount: discount });
          return { success: true, message: 'Coupon applied: $5.00 saved.' };
        } else if (upper === 'FEAST20') {
          const discount = Number((get().subtotal() * 0.2).toFixed(2));
          set({ couponCode: upper, discountAmount: discount });
          return { success: true, message: '20% Discount applied!' };
        }
        return { success: false, message: 'Invalid or expired coupon code.' };
      },

      removeCoupon: () => set({ couponCode: null, discountAmount: 0 }),
      clearCart: () =>
        set({
          items: [],
          shopId: null,
          shopName: null,
          couponCode: null,
          discountAmount: 0,
        }),

      subtotal: () => {
        return Number(
          get()
            .items.reduce((sum, item) => sum + item.totalPrice, 0)
            .toFixed(2)
        );
      },

      total: () => {
        const sub = get().subtotal();
        if (sub === 0) return 0;
        const tot = sub + get().deliveryFee + get().platformFee - get().discountAmount;
        return Number(Math.max(tot, 0).toFixed(2));
      },
    }),
    { name: 'zomato_cart_storage_v2' }
  )
);

// ==========================================
// 4. ORDER & REALTIME TRACKING STORE
// ==========================================
interface OrderState {
  orders: Order[];
  activeOrder: Order | null;
  driverSimulationStep: number;
  placeOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, rejectionReason?: string) => void;
  simulateDriverMove: () => void;
  verifyDeliveryOtp: (orderId: string, otp: string) => boolean;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [MOCK_ACTIVE_ORDER],
      activeOrder: MOCK_ACTIVE_ORDER,
      driverSimulationStep: 0,

      placeOrder: (newOrder) => {
        set((state) => ({
          orders: [newOrder, ...state.orders],
          activeOrder: newOrder,
        }));
      },

      updateOrderStatus: (orderId, status, rejectionReason) => {
        set((state) => {
          const updatedOrders = state.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  rejectionReason: rejectionReason || o.rejectionReason,
                  updatedAt: new Date().toISOString(),
                }
              : o
          );

          const updatedActive =
            state.activeOrder?.id === orderId
              ? {
                  ...state.activeOrder,
                  status,
                  rejectionReason: rejectionReason || state.activeOrder.rejectionReason,
                  updatedAt: new Date().toISOString(),
                }
              : state.activeOrder;

          return { orders: updatedOrders, activeOrder: updatedActive };
        });
      },

      simulateDriverMove: () => {
        const { activeOrder, driverSimulationStep } = get();
        if (!activeOrder || activeOrder.status !== 'ON_THE_WAY') return;

        // Path waypoints from Shop (Soho: 40.7223, -73.9987) to Customer (Tribeca: 40.7198, -74.0089)
        const waypoints = [
          { lat: 40.7223, lng: -73.9987 },
          { lat: 40.7215, lng: -74.0010 },
          { lat: 40.7208, lng: -74.0038 },
          { lat: 40.7202, lng: -74.0065 },
          { lat: 40.7198, lng: -74.0089 },
        ];

        const nextStep = (driverSimulationStep + 1) % waypoints.length;
        const pt = waypoints[nextStep];

        const updatedOrder: Order = {
          ...activeOrder,
          driverLocation: {
            latitude: pt.lat,
            longitude: pt.lng,
            heading: 230,
          },
          estimatedArrivalMins: Math.max(12 - nextStep * 2.5, 2),
        };

        set({
          activeOrder: updatedOrder,
          driverSimulationStep: nextStep,
        });
      },

      verifyDeliveryOtp: (orderId, otp) => {
        const { activeOrder } = get();
        if (!activeOrder || activeOrder.id !== orderId) return false;
        if (activeOrder.deliveryOtp.trim() === otp.trim()) {
          get().updateOrderStatus(orderId, 'DELIVERED');
          return true;
        }
        return false;
      },
    }),
    { name: 'zomato_order_storage' }
  )
);

// ==========================================
// 5. SUPER ADMIN CMS STORE (VIDEOS & DISCOUNT BANNERS)
// ==========================================
interface CMSState {
  videos: ShowcaseVideo[];
  activeVideoId: string;
  banners: CMSBanner[];
  // Video Actions
  addVideo: (video: ShowcaseVideo) => void;
  updateVideo: (id: string, updated: Partial<ShowcaseVideo>) => void;
  deleteVideo: (id: string) => void;
  setActiveVideo: (id: string) => void;
  toggleVideoActive: (id: string) => void;
  activateAllVideos: () => void;
  // Banner Actions
  addBanner: (banner: CMSBanner) => void;
  updateBanner: (id: string, updated: Partial<CMSBanner>) => void;
  deleteBanner: (id: string) => void;
  toggleBannerStatus: (id: string) => void;
}

export const useCMSStore = create<CMSState>()(
  persist(
    (set, get) => ({
      videos: MOCK_SHOWCASE_VIDEOS,
      activeVideoId: MOCK_SHOWCASE_VIDEOS[0]?.id || 'vid_1',
      banners: MOCK_CMS_BANNERS,

      addVideo: (video) => {
        set((state) => ({
          videos: [video, ...state.videos],
        }));
      },

      updateVideo: (id, updated) => {
        set((state) => ({
          videos: state.videos.map((v) => (v.id === id ? { ...v, ...updated } : v)),
        }));
      },

      deleteVideo: (id) => {
        set((state) => {
          const remaining = state.videos.filter((v) => v.id !== id);
          return {
            videos: remaining,
            activeVideoId: state.activeVideoId === id ? remaining[0]?.id || '' : state.activeVideoId,
          };
        });
      },

      // Sets which video is currently playing/focused without deactivating others from hero reels
      setActiveVideo: (id) => {
        set(() => ({
          activeVideoId: id,
        }));
      },

      // Toggle individual video in/out of the Customer Hero Showcase (supports 10+ active videos)
      toggleVideoActive: (id) => {
        set((state) => ({
          videos: state.videos.map((v) => (v.id === id ? { ...v, isActive: !v.isActive } : v)),
        }));
      },

      // Make all 10+ videos active heroes
      activateAllVideos: () => {
        set((state) => ({
          videos: state.videos.map((v) => ({ ...v, isActive: true })),
        }));
      },

      addBanner: (banner) => {
        set((state) => ({
          banners: [banner, ...state.banners],
        }));
      },

      updateBanner: (id, updated) => {
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, ...updated } : b)),
        }));
      },

      deleteBanner: (id) => {
        set((state) => ({
          banners: state.banners.filter((b) => b.id !== id),
        }));
      },

      toggleBannerStatus: (id) => {
        set((state) => ({
          banners: state.banners.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b)),
        }));
      },
    }),
    { name: 'zomato_cms_storage_v4' }
  )
);

// ==========================================
// 6. SHOP CATALOG & RESTAURANT MANAGEMENT STORE
// ==========================================
export interface ShopCatalogState {
  shops: Shop[];
  categories: FoodCategory[];
  foods: FoodItem[];
  addonGroups: FoodAddonGroup[];
  activeShopId: string;
  savedShopIds: string[];

  // Active shop selection
  setActiveShopId: (shopId: string) => void;

  // Bookmarks
  toggleBookmark: (shopId: string) => void;
  isBookmarked: (shopId: string) => boolean;

  // Restaurant Shop CRUD
  addShop: (shopData: Omit<Shop, 'id' | 'slug'>) => Shop;
  updateShop: (id: string, updated: Partial<Shop>) => void;
  deleteShop: (id: string) => void;
  toggleShopOpen: (id: string) => void;

  // Gallery (Max 6 enforcement)
  updateShopGallery: (id: string, gallery: GalleryMediaItem[]) => { success: boolean; message: string };
  addGalleryItem: (shopId: string, item: Omit<GalleryMediaItem, 'id'>) => { success: boolean; message: string };
  removeGalleryItem: (shopId: string, itemId: string) => void;

  // Popular Items (Max 6 enforcement)
  updateShopPopularItems: (shopId: string, popularIds: string[]) => { success: boolean; message: string };
  toggleFoodPopular: (foodId: string) => { success: boolean; message: string };

  // Schedule & Order Modes
  updateShopSchedule: (
    shopId: string,
    schedule: { [day: string]: DaySchedule },
    openTime?: string,
    closeTime?: string
  ) => void;
  updateShopOrderModes: (
    shopId: string,
    modes: { allowSelfPickup?: boolean; allowHomeDelivery?: boolean; allowAdvanceOrder?: boolean }
  ) => void;

  // Categories CRUD (Unlimited)
  addCategory: (category: { name: string; icon?: string; shopId?: string }) => FoodCategory;
  updateCategory: (id: string, updated: Partial<FoodCategory>) => void;
  deleteCategory: (id: string) => void;

  // Food Items CRUD
  addFood: (food: Omit<FoodItem, 'id' | 'discountPercentage'>) => { success: boolean; message: string; food?: FoodItem };
  updateFood: (id: string, updated: Partial<FoodItem>) => { success: boolean; message: string };
  deleteFood: (id: string) => void;
  toggleFoodAvailability: (id: string) => void;

  // Customizations / Requirements (Addon Groups)
  addAddonGroup: (group: Omit<FoodAddonGroup, 'id'>) => FoodAddonGroup;
  updateAddonGroup: (id: string, updated: Partial<FoodAddonGroup>) => void;
  deleteAddonGroup: (id: string) => void;
}

export const useShopCatalogStore = create<ShopCatalogState>()(
  persist(
    (set, get) => ({
      shops: MOCK_SHOPS,
      categories: MOCK_CATEGORIES,
      foods: MOCK_FOODS,
      addonGroups: MOCK_ADDON_GROUPS,
      activeShopId: 'shop_1',
      savedShopIds: ['shop_4'], // Bookmark Pizzerias Dining by default

      setActiveShopId: (shopId) => {
        set({ activeShopId: shopId });
      },

      toggleBookmark: (shopId) => {
        set((state) => {
          const exists = state.savedShopIds.includes(shopId);
          return {
            savedShopIds: exists
              ? state.savedShopIds.filter((id) => id !== shopId)
              : [...state.savedShopIds, shopId],
          };
        });
      },

      isBookmarked: (shopId) => {
        return get().savedShopIds.includes(shopId);
      },

      addShop: (shopData) => {
        const id = 'shop_' + Date.now();
        const slug = shopData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');

        const newShop: Shop = {
          ...shopData,
          id,
          slug,
          status: 'APPROVED',
          rating: 5.0,
          reviewCount: 1,
          galleryMedia: shopData.galleryMedia || [],
          popularItemIds: shopData.popularItemIds || [],
          allowSelfPickup: shopData.allowSelfPickup ?? true,
          allowHomeDelivery: shopData.allowHomeDelivery ?? true,
          allowAdvanceOrder: shopData.allowAdvanceOrder ?? true,
          distanceKm: shopData.distanceKm ?? 1.2,
          distanceText: shopData.distanceText ?? '1.2 km away • Free Delivery',
        };

        set((state) => ({
          shops: [newShop, ...state.shops],
          activeShopId: id,
        }));

        return newShop;
      },

      updateShop: (id, updated) => {
        set((state) => ({
          shops: state.shops.map((s) => (s.id === id ? { ...s, ...updated } : s)),
        }));
      },

      deleteShop: (id) => {
        set((state) => {
          const remaining = state.shops.filter((s) => s.id !== id);
          return {
            shops: remaining,
            activeShopId: state.activeShopId === id ? remaining[0]?.id || '' : state.activeShopId,
            foods: state.foods.filter((f) => f.shopId !== id),
          };
        });
      },

      toggleShopOpen: (id) => {
        set((state) => ({
          shops: state.shops.map((s) => (s.id === id ? { ...s, isOpen: !s.isOpen } : s)),
        }));
      },

      updateShopGallery: (id, gallery) => {
        if (gallery.length > 6) {
          return { success: false, message: 'Maximum 6 media items (images or videos) allowed in the gallery.' };
        }
        set((state) => ({
          shops: state.shops.map((s) => (s.id === id ? { ...s, galleryMedia: gallery } : s)),
        }));
        return { success: true, message: 'Gallery updated successfully!' };
      },

      addGalleryItem: (shopId, item) => {
        const targetShop = get().shops.find((s) => s.id === shopId);
        if (!targetShop) return { success: false, message: 'Shop not found' };

        const currentGallery = targetShop.galleryMedia || [];
        if (currentGallery.length >= 6) {
          return {
            success: false,
            message: 'Gallery limit reached! Maximum 6 images or videos can be showcased.',
          };
        }

        const newItem: GalleryMediaItem = {
          ...item,
          id: 'gallery_' + Date.now(),
        };

        const updatedGallery = [...currentGallery, newItem];
        get().updateShopGallery(shopId, updatedGallery);
        return { success: true, message: 'Media item added to gallery!' };
      },

      removeGalleryItem: (shopId, itemId) => {
        const targetShop = get().shops.find((s) => s.id === shopId);
        if (!targetShop) return;
        const currentGallery = targetShop.galleryMedia || [];
        const updated = currentGallery.filter((g) => g.id !== itemId);
        get().updateShopGallery(shopId, updated);
      },

      updateShopPopularItems: (shopId, popularIds) => {
        if (popularIds.length > 6) {
          return { success: false, message: 'Maximum 6 items can be marked as Popular.' };
        }
        set((state) => ({
          shops: state.shops.map((s) => (s.id === shopId ? { ...s, popularItemIds: popularIds } : s)),
          foods: state.foods.map((f) =>
            f.shopId === shopId ? { ...f, isPopular: popularIds.includes(f.id) } : f
          ),
        }));
        return { success: true, message: 'Popular items updated!' };
      },

      toggleFoodPopular: (foodId) => {
        const { foods, shops } = get();
        const targetFood = foods.find((f) => f.id === foodId);
        if (!targetFood) return { success: false, message: 'Food item not found' };

        const shopId = targetFood.shopId;
        const willBePopular = !targetFood.isPopular;

        if (willBePopular) {
          const currentPopularCount = foods.filter((f) => f.shopId === shopId && f.isPopular).length;
          if (currentPopularCount >= 6) {
            return {
              success: false,
              message: 'Maximum 6 items can be marked as Popular in this restaurant.',
            };
          }
        }

        const updatedFoods = foods.map((f) => (f.id === foodId ? { ...f, isPopular: willBePopular } : f));
        const newPopularIds = updatedFoods.filter((f) => f.shopId === shopId && f.isPopular).map((f) => f.id);

        set({
          foods: updatedFoods,
          shops: shops.map((s) => (s.id === shopId ? { ...s, popularItemIds: newPopularIds } : s)),
        });

        return {
          success: true,
          message: willBePopular ? 'Item marked as Popular!' : 'Item removed from Popular.',
        };
      },

      updateShopSchedule: (shopId, schedule, openTime, closeTime) => {
        set((state) => ({
          shops: state.shops.map((s) =>
            s.id === shopId
              ? {
                  ...s,
                  weeklySchedule: schedule,
                  openingTime: openTime || s.openingTime,
                  closingTime: closeTime || s.closingTime,
                }
              : s
          ),
        }));
      },

      updateShopOrderModes: (shopId, modes) => {
        set((state) => ({
          shops: state.shops.map((s) => (s.id === shopId ? { ...s, ...modes } : s)),
        }));
      },

      addCategory: (category) => {
        const id = 'cat_' + Date.now();
        const newCat: FoodCategory = {
          id,
          name: category.name,
          shopId: category.shopId,
          sortOrder: get().categories.length,
        };

        set((state) => ({
          categories: [...state.categories, newCat],
        }));

        return newCat;
      },

      updateCategory: (id, updated) => {
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...updated } : c)),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },

      addFood: (food) => {
        const id = 'food_' + Date.now();

        // Calculate discount percentage automatically
        let discountPercentage: number | undefined = undefined;
        if (food.discountPrice && food.discountPrice < food.price && food.price > 0) {
          discountPercentage = Math.round(((food.price - food.discountPrice) / food.price) * 100);
        }

        // Check popular item cap of 6
        if (food.isPopular) {
          const currentShopPopular = get().foods.filter((f) => f.shopId === food.shopId && f.isPopular);
          if (currentShopPopular.length >= 6) {
            return {
              success: false,
              message: 'Maximum 6 items can be marked as Popular. Please unmark an existing popular item first.',
            };
          }
        }

        const newFood: FoodItem = {
          ...food,
          id,
          discountPercentage,
          isAvailable: food.isAvailable ?? true,
          ingredients: food.ingredients || [],
          removableIngredients: food.removableIngredients || [],
          addonGroups: food.addonGroups || [],
        };

        set((state) => {
          const updatedFoods = [newFood, ...state.foods];
          const updatedShops = newFood.isPopular
            ? state.shops.map((s) =>
                s.id === newFood.shopId
                  ? { ...s, popularItemIds: [...(s.popularItemIds || []), newFood.id].slice(0, 6) }
                  : s
              )
            : state.shops;

          return { foods: updatedFoods, shops: updatedShops };
        });

        return {
          success: true,
          message: 'Food item created successfully!',
          food: newFood,
        };
      },

      updateFood: (id, updated) => {
        const currentFood = get().foods.find((f) => f.id === id);
        if (!currentFood) return { success: false, message: 'Food item not found' };

        const price = updated.price !== undefined ? updated.price : currentFood.price;
        const discountPrice =
          updated.discountPrice !== undefined ? updated.discountPrice : currentFood.discountPrice;

        let discountPercentage: number | undefined = undefined;
        if (discountPrice && discountPrice < price && price > 0) {
          discountPercentage = Math.round(((price - discountPrice) / price) * 100);
        }

        // Popular cap enforcement
        if (updated.isPopular && !currentFood.isPopular) {
          const count = get().foods.filter((f) => f.shopId === currentFood.shopId && f.isPopular).length;
          if (count >= 6) {
            return {
              success: false,
              message: 'Maximum 6 items can be marked as Popular for this restaurant.',
            };
          }
        }

        const modified: FoodItem = {
          ...currentFood,
          ...updated,
          discountPercentage,
        };

        set((state) => {
          const updatedFoods = state.foods.map((f) => (f.id === id ? modified : f));
          const updatedShops = state.shops.map((s) => {
            if (s.id === currentFood.shopId) {
              const popularIds = updatedFoods
                .filter((f) => f.shopId === s.id && f.isPopular)
                .map((f) => f.id);
              return { ...s, popularItemIds: popularIds };
            }
            return s;
          });

          return { foods: updatedFoods, shops: updatedShops };
        });

        return { success: true, message: 'Food item updated successfully!' };
      },

      deleteFood: (id) => {
        set((state) => {
          const food = state.foods.find((f) => f.id === id);
          const remainingFoods = state.foods.filter((f) => f.id !== id);
          const updatedShops = food
            ? state.shops.map((s) =>
                s.id === food.shopId
                  ? {
                      ...s,
                      popularItemIds: (s.popularItemIds || []).filter((pid) => pid !== id),
                    }
                  : s
              )
            : state.shops;

          return { foods: remainingFoods, shops: updatedShops };
        });
      },

      toggleFoodAvailability: (id) => {
        set((state) => ({
          foods: state.foods.map((f) => (f.id === id ? { ...f, isAvailable: !f.isAvailable } : f)),
        }));
      },

      addAddonGroup: (group) => {
        const id = 'addon_' + Date.now();
        const newGroup: FoodAddonGroup = {
          ...group,
          id,
          options: group.options.map((opt, idx) => ({
            ...opt,
            id: opt.id || 'opt_' + Date.now() + '_' + idx,
            addonGroupId: id,
          })),
        };

        set((state) => ({
          addonGroups: [...state.addonGroups, newGroup],
        }));

        return newGroup;
      },

      updateAddonGroup: (id, updated) => {
        set((state) => ({
          addonGroups: state.addonGroups.map((g) => (g.id === id ? { ...g, ...updated } : g)),
        }));
      },

      deleteAddonGroup: (id) => {
        set((state) => ({
          addonGroups: state.addonGroups.filter((g) => g.id !== id),
        }));
      },
    }),
    { name: 'zomato_shop_catalog_storage_v2' }
  )
);
