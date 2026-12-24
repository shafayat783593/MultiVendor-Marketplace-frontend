'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from '../api/auth.api';
import { getApiErrorMessage } from '../lib/apiClient';
import { dashboardForRole } from '../lib/roleGuard';
import type { LoginRequest, RegisterRequest, User } from '../types/index';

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

/** Login mutation — shows a sonner toast and redirects by role. */
export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: LoginRequest) => {
      const res = await loginRequest(req);
      return res.data;
    },
    onSuccess: (_data, _vars, _ctx) => {
      queryClient.clear();
      router.replace('/');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Login failed'));
    },
  });
}

/** Register mutation — shows a sonner toast and redirects to home. */
export function useRegister() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (req: RegisterRequest) => {
      const res = await registerRequest(req);
      return res.data;
    },
    onSuccess: () => {
      queryClient.clear();
      router.replace('/');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Registration failed'));
    },
  });
}

/** Logout mutation — clears the query cache and sends the user to /login. */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await logoutRequest();
      return res;
    },
    onSuccess: () => {
      queryClient.clear();
      router.replace('/login');
    },
    onError: (error) => {
      // Even if the server call fails, drop the local session.
      queryClient.clear();
      toast.error(getApiErrorMessage(error, 'Signed out locally'));
      router.replace('/login');
    },
  });
}

/**
 * Full login flow used by the login form: mutate, then redirect by role.
 * Returns the role home so the caller can reset the form immediately.
 */
export async function performLogin(req: LoginRequest): Promise<string> {
  const res = await loginRequest(req);
  return dashboardForRole(res.data?.user?.role);
}

export type { User };
