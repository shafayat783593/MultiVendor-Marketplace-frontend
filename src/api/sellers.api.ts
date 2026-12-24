import { apiFetch } from '../lib/apiClient';
import type { ApiResponse, SellerSummary } from '../types/index';

/** GET /sellers — list sellers (non-admin sees only their own profile). */
export async function getSellers(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<ApiResponse<SellerSummary[]>> {
  return apiFetch<ApiResponse<SellerSummary[]>>('/api/v1/sellers', {
    query: params ?? {},
  });
}

/** GET /sellers/:id — single seller by id. */
export async function getSeller(id: string): Promise<ApiResponse<SellerSummary>> {
  return apiFetch<ApiResponse<SellerSummary>>(`/api/v1/sellers/${id}`, {
    query: {},
  });
}

/** GET /sellers/my-profile — authenticated vendor's own profile. */
export async function getMyProfile(): Promise<ApiResponse<SellerSummary>> {
  return apiFetch<ApiResponse<SellerSummary>>('/api/v1/sellers/my-profile', {
    query: {},
  });
}
