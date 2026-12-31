/**
 * Shared domain types for the marketplace frontend.
 * These mirror the server models (Prisma schema) and the API envelope.
 */

// ============================================================================
// API envelope
// ============================================================================

/** Standard backend response envelope: { success, statusCode, message, data, meta? } */
export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data: T;
    meta?: ApiMeta;
}

export interface ApiMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiErrorBody {
    success: false;
    statusCode: number;
    name?: string;
    message: string;
    error?: unknown;
    stack?: string;
}

// ============================================================================
// Auth & Users
// ============================================================================

export type UserRole = "CUSTOMER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN";
export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface User {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: UserRole;
    status: UserStatus;
    createdAt: string;
    updatedAt: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
}

// ============================================================================
// Catalog: Category, Product, Inventory
// ============================================================================

export interface Category {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Product {
    id: string;
    sellerId: string;
    categoryId: string;
    supplierId: string | null;
    name: string;
    slug: string;
    description: string;
    sku: string;
    priceBdt: number;
    status: string;
    createdAt: string;
    updatedAt: string;
    features?: string[];
    compareAtPriceBdt?: number | string | null;
    imageUrl?: string | null;
    rating?: number;
    reviewCount?: number;
    availableStock?: number;
    seller?: SellerSummary | null;
    category?: Category | null;
    inventory?: Inventory | null;
}

export interface Inventory {
    id: string;
    productId: string;
    physicalQuantity: number;
    reservedQuantity: number;
    lowStockThreshold: number;
    updatedAt: string;
}

export interface SellerSummary {
    id: string;
    businessName: string;
    status: string;
}

// ============================================================================
// Cart
// ============================================================================

export interface CartItem {
    id: string;
    cartId: string;
    productId: string;
    quantity: number;
    product?: Product;
}

export interface Cart {
    id: string;
    userId: string;
    items: CartItem[];
    createdAt: string;
    updatedAt: string;
}

// ============================================================================
// Orders & Seller sub-orders
// ============================================================================

export type OrderStatus =
    | "PENDING"
    | "PARTIALLY_FULFILLED"
    | "FULFILLED"
    | "CANCELLED"
    | "EXPIRED";

export type SellerOrderStatus =
    | "PENDING"
    | "CONFIRMED"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED";

export type PaymentMethod = "COD" | "ONLINE_GATEWAY";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export interface Order {
    id: string;
    orderNumber: string;
    customerId: string;
    currency: string;
    subtotalBdt: number;
    shippingTotalBdt: number;
    totalBdt: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    status: OrderStatus;
    shippingAddress: string;
    expiresAt?: string | null;
    createdAt: string;
    updatedAt: string;
    sellerOrders?: SellerOrder[];
}

export interface SellerOrder {
    id: string;
    orderId: string;
    sellerId: string;
    subtotalBdt: number;
    shippingFeeBdt: number;
    totalBdt: number;
    status: SellerOrderStatus;
    deliveredAt?: string | null;
    createdAt: string;
    updatedAt: string;
}

// ============================================================================
// Vendor
// ============================================================================
export type VendorStatus = "APPROVED" | "PENDING" | "REJECTED" | "SUSPENDED";

export interface VendorProfileData {
    id: string;
    userId: string;
    businessName: string;
    tradeLicenseNo: string | null;
    phone: string;
    email: string;
    address: string | null;
    ownerName: string | null;
    businessType: string | null;
    description: string | null;
    logoUrl: string | null;
    bannerUrl: string | null;
    nidNumber: string | null;
    nidDocumentUrl: string | null;
    tradeLicenseDocUrl: string | null;
    tinNumber: string | null;
    district: string | null;
    postalCode: string | null;
    website: string | null;
    productCategories: string[];
    yearsInBusiness: number | null;
    bankName: string | null;
    bankAccountName: string | null;
    bankAccountNumber: string | null;
    bankBranch: string | null;
    bkashNumber: string | null;
    status: VendorStatus | string;
    reviewedById: string | null;
    reviewedAt: string | null;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface VendorProfileUpdatePayload {
    businessName?: string;
    tradeLicenseNo?: string;
    phone?: string;
    address?: string;
    ownerName?: string;
    businessType?: string;
    description?: string;
    logoUrl?: string;
    bannerUrl?: string;
    nidNumber?: string;
    nidDocumentUrl?: string;
    tradeLicenseDocUrl?: string;
    tinNumber?: string;
    district?: string;
    postalCode?: string;
    website?: string;
    productCategories?: string[];
    yearsInBusiness?: number;
    bankName?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    bankBranch?: string;
    bkashNumber?: string;
}
