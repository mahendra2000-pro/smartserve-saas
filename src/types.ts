export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'BILLING' | 'STAFF';

export interface User {
  id: string; // Firebase Auth UID
  restaurant_id: string | null; // null for SUPER_ADMIN
  full_name: string;
  email: string;
  role: UserRole;
  account_status: 'active' | 'disabled';
  created_at: any;
}

export interface Restaurant {
  restaurant_id: string;
  restaurant_name: string;
  owner_name: string;
  phone_number: string;
  email: string;
  address: string;
  subscription_status: 'active' | 'inactive';
  subscription_expiry_date: any; // Firestore Timestamp
  created_at: any;
  updated_at: any;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  category: string;
  dineInPrice: number;
  onlinePrice: number;
  image?: string;
  isAvailable: boolean;
  description?: string;
  notes?: string;
}

export type OrderStatus = 
  | 'PENDING' 
  | 'RECEIVED' 
  | 'PREPARING' 
  | 'READY_FOR_DISPATCH' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'CANCELLED'
  | 'READY' 
  | 'SERVED';

export type OrderType = 'DINE_IN' | 'ONLINE' | 'SWIGGY' | 'ZOMATO';

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export type CustomerType = 'NEW' | 'REGULAR' | 'VIP';

export interface DeliveryDetails {
  deliveryPersonName?: string;
  deliveryPersonPhone?: string;
  vehicleNumber?: string;
  address?: string;
  specialInstructions?: string;
}

export interface Order {
  id: string;
  restaurant_id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  gst: number;
  packingCharge: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  status: OrderStatus;
  type: OrderType;
  customerPhone?: string;
  customerName?: string;
  customerEmail?: string;
  customerAge?: number;
  customerType?: CustomerType;
  createdAt: any; // Firestore Timestamp
  tableNumber?: string;
  deliveryDetails?: DeliveryDetails;
  paymentMethod?: 'COD' | 'UPI' | 'CARD';
}

export interface RestaurantConfig {
  restaurant_id: string;
  onlineOrderingEnabled: boolean;
  deliveryCharge: number;
  packingCharge: number;
  taxRate: number;
  isClosed?: boolean;
  loyaltyOfferThreshold?: number;
  loyaltyOfferMinOrder?: number;
  loyaltyOfferDiscount?: number;
  loyaltyMessageTemplate?: string;
}

export interface Expense {
  id: string;
  restaurant_id: string;
  category: string;
  amount: number;
  description: string;
  date: any;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  restaurant_id: string;
  name: string;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  notes?: string;
}

export interface Customer {
  id: string;
  restaurant_id: string;
  phone: string;
  name: string;
  type: CustomerType;
  age?: number;
  loyaltyPoints: number;
  visitCount: number;
  lastVisit: any;
  notes?: string;
}

export interface DeliveryPerson {
  id: string;
  restaurant_id: string;
  name: string;
  phone: string;
  status: 'AVAILABLE' | 'ON_DELIVERY' | 'OFFLINE';
}
