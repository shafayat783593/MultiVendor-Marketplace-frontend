import { useQuery } from '@tanstack/react-query';
import { getMyVendorProfile } from '@/api/vendor.api';

/**
 * Fetch vendor profile for authenticated user
 */
export const useGetMyVendorProfile = () => {
  return useQuery({
    queryKey: ['vendor-profile'],
    queryFn: getMyVendorProfile,
    retry: false,
  });
};
