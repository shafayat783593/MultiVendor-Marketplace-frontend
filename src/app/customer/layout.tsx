'use client';

import RoleGuard from '@/components/auth/role-guard';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard roles={['CUSTOMER']}>
      <DashboardShell role="CUSTOMER">{children}</DashboardShell>
    </RoleGuard>
  );
}
