'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getMe, logout as logoutRequest } from '../api/auth.api';
import { getApiErrorMessage } from '../lib/apiClient';
import type { User } from '../types/index';

/** Query key for the current user. */
export const ME_QUERY_KEY = ['auth', 'me'] as const;

/**
 * Current authenticated user. Resolves `data.data` to a `User | null`.
 * A 401/403 simply means "guest" — not an error to surface.
 */
export function useGetMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await getMe();
        return res.data ?? null;
      } catch (error) {
        const status = (error as { status?: number }).status;
        if (status === 401 || status === 403) return null;
        throw error;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

/**
 * The one logout used everywhere. Cookies are HttpOnly, so only the server can
 * remove them: if that call fails we say so instead of pretending.
 * The full page load drops every cached query and component state.
 */
export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      client.clear();
      localStorage.removeItem('ZappMart_user');
      localStorage.removeItem('ZappMart_cart');
      window.location.replace('/login');
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Could not log out. Try again.')),
  });
}

export type { User };
