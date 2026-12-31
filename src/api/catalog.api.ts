import { apiFetch } from '../lib/apiClient';
import type { Category, GetCategoriesParams, GetProductsParams, Product } from './types/catalog';

function toArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    // Some endpoints nest as { data: { data: [...] } }
    if (
      obj.data &&
      typeof obj.data === 'object' &&
      Array.isArray((obj.data as Record<string, unknown>).data)
    ) {
      return (obj.data as Record<string, unknown>).data as T[];
    }
  }
  return [];
}

/** Fetch all active categories (used by the "All Departments" dropdown). */
export async function getCategories(params: GetCategoriesParams = {}): Promise<Category[]> {
  const data = await apiFetch<unknown>('/api/v1/categories', {
    query: { ...params, isActive: true },
  });
  return toArray<Category>(data);
}

/** Fetch active products (used by product sections). */
export async function getProducts(params: GetProductsParams = {}): Promise<Product[]> {
  const data = await apiFetch<unknown>('/api/v1/products', {
    query: { status: 'ACTIVE', limit: 24, ...params },
  });
  return toArray<Product>(data);
}

/** Fetch a single product by id/slug (`GET /api/v1/products/:id`). */
export async function getProduct(id: string): Promise<Product | null> {
  try {
    const res = await apiFetch<any>(`/api/v1/products/${id}`, { query: {} });
    return res?.data ?? res ?? null;
  } catch {
    return null;
  }
}
