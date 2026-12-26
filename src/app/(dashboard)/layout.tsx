'use client';

import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import RoleGuard, { AuthGuard } from '@/components/auth/role-guard';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Topbar } from '@/components/dashboard/topbar';
import type { UserRole } from '@/types/index';

/** Map the first dashboard segment to the roles allowed into it. */
function rolesForPath(pathname: string): UserRole[] {
  const segment = pathname.split('/').filter(Boolean)[1] ?? '';
  switch (segment) {
    case 'admin':
      return ['ADMIN', 'SUPER_ADMIN'];
    case 'vendor':
      return ['VENDOR'];
    case 'customer':
      return ['CUSTOMER'];
    default:
      return ['CUSTOMER', 'VENDOR', 'ADMIN', 'SUPER_ADMIN'];
  }
}

/** Pick the role label used for the sidebar nav set. */
function navRoleForPath(pathname: string): string {
  const segment = pathname.split('/').filter(Boolean)[1] ?? '';
  if (segment === 'admin') return 'ADMIN';
  if (segment === 'vendor') return 'VENDOR';
  if (segment === 'customer') return 'CUSTOMER';
  return 'CUSTOMER';
}

/**
 * Dashboard shell: role guard + fixed sidebar + sticky topbar + main content.
 * Follows the UMS reference AuthGuard/RoleGuard + Shell pattern.
 */
export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roles = rolesForPath(pathname);
  const role = navRoleForPath(pathname);
  // A full wildcard set means "any authenticated user" → plain AuthGuard.
  const openAccess = roles.length === 4;

  const content = (
    <div className="flex min-h-svh w-full bg-background">
      {/* Sidebar: sticky on large screens only. */}
      <div className="sticky top-0 hidden h-svh lg:block">
        <Sidebar role={role} />
      </div>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 z-50 shadow-2xl">
            <Sidebar role={role} className="h-svh" />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onToggleSidebar={() => setMobileOpen((v) => !v)} />
        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-7">{children}</main>
        <footer className="px-4 pb-5 sm:px-6">
          <p className="text-[11px] text-muted-foreground">
            ZappMart Electronics · Multi-vendor marketplace
          </p>
        </footer>
      </div>
    </div>
  );

  if (openAccess) {
    return <AuthGuard>{content}</AuthGuard>;
  }

  return <RoleGuard roles={roles}>{content}</RoleGuard>;
}
