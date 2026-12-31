import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyVendorProfile, updateMyVendorProfile } from "@/api/vendor.api";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/apiClient";

/**
 * Fetch vendor profile for authenticated user
 */
export const useGetMyVendorProfile = () => {
    return useQuery({
        queryKey: ["vendor-profile"],
        queryFn: getMyVendorProfile,
        retry: false,
    });
};

/**
 * Update vendor profile for authenticated user
 */
export const useUpdateMyVendorProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateMyVendorProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["vendor-profile"] });
            toast.success("Vendor Profile Updated!");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error));
        },
    });
};
