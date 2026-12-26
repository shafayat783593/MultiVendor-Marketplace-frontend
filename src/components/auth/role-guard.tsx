'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import Loading from '@/app/loading';
import { useGetMe } from '@/hooks/auth.hook';
import { dashboardForRole, hasRole } from '@/lib/roleGuard';
import type { UserRole } from '@/types/index';
import AccessDenied from './access-denied';

/** Guests go to /login; signed-in users with the wrong role see "access denied". */
export default function RoleGuard({ children, roles }: { children: ReactNode; roles: UserRole[] }) {
  const router = useRouter();
  const { data: user, isPending } = useGetMe();

  useEffect(() => {
    if (!isPending && !user) router.replace('/login');
  }, [isPending, user, router]);

  if (!user) return <Loading />;
  if (!hasRole(user.role, roles)) return <AccessDenied role={user.role} required={roles} />;
  return <>{children}</>;
}

/** Any signed-in user. Guests go to /login. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending } = useGetMe();

  useEffect(() => {
    if (!isPending && !user) router.replace('/login');
  }, [isPending, user, router]);

  if (!user) return <Loading />;
  return <>{children}</>;
}

/** /login and /register bounce people who already have a session. */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isPending } = useGetMe();

  useEffect(() => {
    if (!user) return;
    // "Buy now" remembers the checkout page before sending a guest to sign in
    const next = sessionStorage.getItem('after-login');
    sessionStorage.removeItem('after-login');
    router.replace(next && user.role === 'CUSTOMER' ? next : dashboardForRole(user.role));
  }, [user, router]);

  if (isPending || user) return <Loading />;
  return <>{children}</>;
}
