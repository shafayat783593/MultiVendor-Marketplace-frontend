import { apiFetch } from '../lib/apiClient';
import type { ApiResponse, SellerSummary, UpdateVendorProfilePayload, VendorProfileData } from '../types/index';

const apiVersion = 'v1';

/** GET /sellers — list sellers (non-admin sees only their own profile). */
export async function getSellers(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}): Promise<ApiResponse<SellerSummary[]>> {
  return apiFetch<ApiResponse<SellerSummary[]>>(`/api/${apiVersion}/sellers`, {
    query: params ?? {},
  });
}

/** GET /sellers/:id — single seller by id. */
export async function getSeller(id: string): Promise<ApiResponse<SellerSummary>> {
  return apiFetch<ApiResponse<SellerSummary>>(`/api/${apiVersion}/sellers/${id}`, {
    query: {},
  });
}

/** GET /sellers/my-profile — authenticated vendor's own profile. */
export async function getMyProfile(): Promise<ApiResponse<VendorProfileData>> {
  return apiFetch<ApiResponse<VendorProfileData>>(`/api/${apiVersion}/sellers/my-profile`, {
    query: {},
  });
}

/** PATCH /sellers/my-profile — update authenticated vendor's own profile. */
export async function updateMyProfile(payload : UpdateVendorProfilePayload) {
  return apiFetch<ApiResponse<UpdateVendorProfilePayload>>(`/api/${apiVersion}/sellers/my-profile`, {
    method: "PATCH",
    body: payload,
  });
}
