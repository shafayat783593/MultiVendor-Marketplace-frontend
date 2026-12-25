'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Vendors" endpoint="/api/v1/sellers" columns={[['Business', (r) => r.businessName],['Email', (r) => r.email],['Status', (r) => r.status]]} actions={[{ label: 'Approve', show: (r) => r.status !== 'APPROVED', path: (r) => `/api/v1/sellers/${r.id}/status`, body: () => ({ status: 'APPROVED' }) }, { label: 'Reject', show: (r) => r.status === 'PENDING', path: (r) => `/api/v1/sellers/${r.id}/status`, body: () => ({ status: 'REJECTED' }) }, { label: 'Suspend', show: (r) => r.status === 'APPROVED', path: (r) => `/api/v1/sellers/${r.id}/status`, body: () => ({ status: 'SUSPENDED' }) }]} />;
}
