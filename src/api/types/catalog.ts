/**
 * Catalog domain types mirroring the marketplace server models:
 * Category, Product, Inventory and SellerProfile.
 *
 * The server returns monetary `priceBdt` as a Decimal string; we coerce it to
 * a number here for presentation. `availableStock` is derived from inventory.
 */

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SellerSummary {
  id: string;
  businessName: string;
  status: string;
}

export interface ProductInventory {
  physicalQuantity: number;
  reservedQuantity: number;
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
  availableStock: number;
  seller?: SellerSummary | null;
  category?: Category | null;
  inventory?: ProductInventory | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface GetCategoriesParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
  search?: string;
}

export interface GetProductsParams {
  page?: number;
  limit?: number;
  status?: string;
  categoryId?: string;
  sellerId?: string;
  search?: string;
}
