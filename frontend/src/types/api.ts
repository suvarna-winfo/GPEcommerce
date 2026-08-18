// Shared TypeScript contracts mirroring the backend DTOs (com.jewel.dto.*).
// Enums are serialized by Jackson using their Java name (e.g. Karatage.K24 -> "K24").

export type Karatage = 'K18' | 'K22' | 'K24';
export type MetalType = 'GOLD' | 'SILVER';
export type PaymentMode = 'CARD' | 'UPI' | 'NETBANKING' | 'EMI';
export type OrderStatus =
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

// --- Auth ---
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  customerId: { value: string };
}

// --- Pricing ---
export interface GoldRate {
  karatage: Karatage;
  ratePerGram: number;
  source: string;
  effectiveAt: string; // ISO Instant
}

export interface PriceBreakdown {
  metalCost: number;
  makingCharge: number;
  stoneCharge: number;
  gstAmount: number;
  finalPrice: number;
}

// --- Catalog ---
export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  metalType: MetalType;
  karatage: Karatage;
  grossWeight: number;
  stoneWeight: number;
  stockQuantity: number;
  images: string; // comma-separated URLs
}

export interface ProductDetails {
  product: Product;
  priceBreakdown: PriceBreakdown;
}

// --- Cart ---
export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  lockedUnitPrice: number;
}

export interface Cart {
  id: string;
  status: string;
  priceLockExpiresAt: string; // ISO Instant
  items: CartItem[];
  subtotal: number;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

// --- Orders ---
export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotalAmount: number;
  gstAmount: number;
  totalAmount: number;
  transactionDate: string; // ISO Instant
}

export interface OrderRequest {
  cartId: string;
  addressId: string;
  panNumber?: string;
  paymentMode: PaymentMode;
}

export interface PaymentCallbackRequest {
  gatewayTransactionId: string;
  status: 'SUCCESS' | 'FAILED';
}

export interface Tracking {
  waybillNumber: string;
  courierPartner: string;
  currentStatus: string;
  estimatedDeliveryDate: string; // ISO LocalDate
  statusSequence: string[];
}

// --- Logistics ---
export interface Serviceability {
  serviceable: boolean;
  estimatedDeliveryDays: number | null;
}

// --- Error envelope (com.jewel.dto.ApiErrorResponseDTO) ---
export interface ApiErrorResponse {
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  timestamp?: string;
}

// --- Spring Data Page<T> ---
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
}
