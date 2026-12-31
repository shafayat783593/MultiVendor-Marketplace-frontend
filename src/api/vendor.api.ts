import { apiClient } from '@/lib/apiClientN';
import type { ApiResponse, VendorProfileData, VendorProfileUpdatePayload } from '@/types';

const appVersion = 'v1';

/**
 * GET api/v1/sellers/my-profile
 * Get vendor profile for authenticated user
 */
export const getMyVendorProfile = () => {
  return apiClient<ApiResponse<VendorProfileData>>(`api/${appVersion}/sellers/my-profile`);
};

/**
 * PATCH api/v1/sellers/my-profile
 * Update vendor profile for authenticated user
 */
export const updateMyVendorProfile = (payload : VendorProfileUpdatePayload) => {
  return apiClient<ApiResponse<VendorProfileUpdatePayload>>(`api/${appVersion}/sellers/my-profile`, {
    method: "PATCH",
    body: payload,
  });
};


