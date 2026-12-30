import { apiClient } from '@/lib/apiClientN';
import type { ApiResponse, VendorProfileData } from '@/types';

const appVersion = 'v1';

/**
 * GET api/v1/sellers/my-profile
 * Get vendor profile for authenticated user
 */
export const getMyVendorProfile = () => {
  return apiClient<ApiResponse<VendorProfileData>>(`api/${appVersion}/sellers/my-profile`);
};
