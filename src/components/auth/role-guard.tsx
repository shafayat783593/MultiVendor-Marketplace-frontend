'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import AuthLoading from './auth-loading';
import AccessDenied from './access-denied';
import { useGetMe } from '@/hooks/auth.hook';
import { dashboardForRole, hasRole } from '@/lib/roleGuard';
import type { UserRole } from '@/types/index';

interface RoleGuardProps {
  children: ReactNode;
  /** Roles allowed to view the wrapped content. */
  roles: UserRole[];
}

/**
 * Client guard that enforces roles.
 *
 * - Pending session → branded loading screen.
 * - Unauthenticated (401/403) → redirect to /login.
 * - Authenticated but wrong role → AccessDenied screen.
 * - Authorized → render children.
 */
export default function RoleGuard({ children, roles }: RoleGuardProps) {
  const router = useRouter();
  const { data: user, isPending, isError } = useGetMe();

  const isAuthorized = !!user && hasRole(user.role, roles);

  useEffect(() => {
    if (isPending) return;
    if (isError || !user) {
      router.replace('/login');
    }
  }, [isPending, isError, user, router]);

  if (isPending) return <AuthLoading />;

  if (isError || !user) {
    return <AuthLoading label="Redirecting to login" />;
  }

  if (isAuthorized) return <>{children}</>;

  return <AccessDenied role={user.role} required={roles} />;
}

/**
 * Requires any authenticated user (any role). Redirects guests to /login.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError } = useGetMe();

  const loggedOut = !isPending && (isError || !user);

  useEffect(() => {
    if (loggedOut) router.replace('/login');
  }, [loggedOut, router]);

  if (loggedOut) return <AuthLoading label="Redirecting to login" />;
  if (isPending || !user) return <AuthLoading />;

  return <>{children}</>;
}

/**
 * For /login and /register: bounces already-authenticated users to their
 * role's home route.
 */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending } = useGetMe();

  useEffect(() => {
    if (isPending || !user) return;
    router.replace(dashboardForRole(user.role));
  }, [isPending, user, router]);

  if (isPending) return <AuthLoading label="Checking session" />;

  if (user) return <AuthLoading label="Redirecting…" />;

  return <>{children}</>;
}
