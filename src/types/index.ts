// ==========================================
// ZOMATO 3D PLATFORM - CORE TYPE DEFINITIONS
// ==========================================

export type UserRole = 'CUSTOMER' | 'SHOP_OWNER' | 'DELIVERY_PARTNER' | 'SUPER_ADMIN';

export type ShopStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type DriverStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'OFFLINE' | 'ONLINE' | 'BUSY';

export type OrderStatus =
  | 'PLACED'
  | 'PENDING_ACCEPTANCE'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'DRIVER_ASSIGNED'
  | 'DRIVER_ACCEPTED'
  | 'PICKED_UP'
  | 'ON_THE_WAY'
  | 'ARRIVED_AT_CUSTOMER'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'CARD' | 'UPI' | 'WALLET';
export type SpicyLevel = 'NONE' | 'MILD' | 'MEDIUM' | 'HOT' | 'EXTRA_HOT';

// --- User Profiles ---
export interface User {
  id: string;
  email: string;
  phone?: string;
  password?: string;
  adminId?: string;
  role: UserRole;
  fullName: string;
  avatarUrl?: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  // Role specific metadata
  shopName?: string;
  shopSlug?: string;
  vehicleType?: string;
  vehicleNumber?: string;
}

// --- Shop Entities ---
export interface GalleryMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  title?: string;
}

export interface DaySchedule {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  galleryMedia?: GalleryMediaItem[]; // Max 6 images or videos
  addressLine: string;
  city: string;
  area: string;
  latitude: number;
  longitude: number;
  phone: string;
  status: ShopStatus;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
  weeklySchedule?: { [day: string]: DaySchedule };
  allowSelfPickup?: boolean;
  allowHomeDelivery?: boolean;
  allowAdvanceOrder?: boolean;
  popularItemIds?: string[]; // Max 6 items
  distanceKm?: number;
  distanceText?: string;
  minimumOrder: number;
  baseDeliveryFee: number;
  deliveryRadiusKm: number;
  commissionRate: number;
  rating: number;
  reviewCount: number;
  estimatedDeliveryMins: number;
  tags: string[];
}

// --- Food Catalog & Customizations ---
export interface FoodCategory {
  id: string;
  shopId?: string; // Optional if global category
  name: string;
  icon?: string;
  sortOrder: number;
}

export interface FoodCustomizationOption {
  id: string;
  addonGroupId: string;
  name: string;
  additionalPrice: number;
  isDefault?: boolean;
}

export interface FoodAddonGroup {
  id: string;
  name: string; // e.g. "Select Size", "Extra Toppings", "Sauces"
  isRequired: boolean;
  allowMultiple: boolean;
  maxSelection?: number;
  options: FoodCustomizationOption[];
}

export interface FoodItem {
  id: string;
  shopId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  imageUrl: string;
  model3dKey?: 'burger' | 'pizza' | 'ramen' | 'donut' | 'custom';
  model3dUrl?: string;
  spicyLevel: SpicyLevel;
  preparationTimeMins: number;
  isAvailable: boolean;
  ingredients: string[];
  removableIngredients: string[];
  addonGroups?: FoodAddonGroup[];
  isPopular?: boolean;
  isRecommended?: boolean;
  calories?: number;
}

// --- Cart & Addresses ---
export interface CartCustomization {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  price: number;
}

export interface CartItem {
  id: string;
  foodItem: FoodItem;
  quantity: number;
  selectedSize?: string;
  customizations: CartCustomization[];
  removedIngredients: string[];
  specialInstructions?: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Address {
  id: string;
  userId: string;
  type: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  city: string;
  area: string;
  road?: string;
  block?: string;
  houseNo?: string;
  completeAddress: string;
  latitude: number;
  longitude: number;
  deliveryInstructions?: string;
  isDefault?: boolean;
}

// --- Orders & Tracking ---
export interface OrderItemRecord {
  id: string;
  foodItemId: string;
  foodName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customizationsSummary: string[];
  removedIngredients: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  status: OrderStatus;
  rejectionReason?: string;
  deliveryAddress: Address;
  items: OrderItemRecord[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  deliveryOtp: string; // 4 or 6 digit OTP
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  assignedDriverVehicle?: string;
  assignedDriverAvatar?: string;
  driverLocation?: {
    latitude: number;
    longitude: number;
    heading?: number;
  };
  estimatedArrivalMins: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// --- Delivery Partner ---
export interface DeliveryPartner {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  avatarUrl: string;
  status: DriverStatus;
  vehicleType: 'Motorcycle' | 'Bicycle' | 'Scooter' | 'Car';
  vehicleNumber: string;
  currentLatitude: number;
  currentLongitude: number;
  isOnline: boolean;
  todayEarnings: number;
  totalEarnings: number;
  todayDeliveries: number;
  totalDeliveries: number;
  rating: number;
  activeOrderId?: string;
}

// --- Reviews ---
export interface Review {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  shopId: string;
  driverId?: string;
  foodRating: number;
  deliveryRating: number;
  tasteRating: number;
  packagingRating: number;
  comment: string;
  photos?: string[];
  shopReply?: string;
  isReported?: boolean;
  isVerifiedPurchase?: boolean;
  createdAt: string;
}

// --- Coupons & Discounts ---
export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountPercent?: number;
  fixedDiscountAmount?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  shopId?: string;
  expiresAt: string;
  isActive: boolean;
  usageCount: number;
}

// --- Platform CMS & Settings ---
export interface ShowcaseVideo {
  id: string;
  title: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  videoUrl: string;
  badge: string;
  dishId?: string;
  isActive: boolean;
}

export interface CMSBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  discountTag: string;
  couponCode?: string;
  imageUrl: string;
  actionUrl: string;
  bgColor: string;
  isActive: boolean;
}

export interface PlatformSettings {
  platformName: string;
  commissionPercent: number;
  baseDeliveryFee: number;
  platformFee: number;
  isMaintenanceMode: boolean;
  supportEmail: string;
  supportPhone: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}
