import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyProfile, updateMyProfile } from "@/api/sellers.api";
import { ApiError } from "@/lib/apiClient";
import { useRouter } from "next/navigation";
import type { UpdateVendorProfilePayload } from "@/types";

/** Query key for the current seller */
export const SELLER_QUERY_KEY = ["seller-profile"] as const;

/**
 * Current authenticated user.
 * A 401/403 redirects user to login page.
 */
export function useGetMyProfile() {
    const router = useRouter();
    return useQuery({
        queryKey: SELLER_QUERY_KEY,
        queryFn: async () => {
            try {
                const res = await getMyProfile();
                if (!res.data) {
                    throw new ApiError("Seller profile not found!", 404);
                }
                return res.data;
            } catch (error) {
                const status = (error as { status?: number }).status;
                if (status === 401 || status === 403) {
                    router.replace("/");
                }
                throw error;
            }
        },
        staleTime: 60_000,
        retry: false,
    });
}

/**
 * Current authenticated user.
 * Update current profile data.
 * onsuccess updated cache data, invalidates otherwise
 */
export function useUpdateMyProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: UpdateVendorProfilePayload) =>
            updateMyProfile(payload),
        onSuccess: (res) => {
            if (res.data) {
                queryClient.setQueryData(SELLER_QUERY_KEY, res.data);
            } else
                queryClient.invalidateQueries({ queryKey: SELLER_QUERY_KEY });
        },
    });
}
