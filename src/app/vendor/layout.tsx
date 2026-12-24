'use client';

import RoleGuard from '@/components/auth/role-guard';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard roles={['VENDOR']}>
      <DashboardShell role="VENDOR">{children}</DashboardShell>
    </RoleGuard>
  );
}
