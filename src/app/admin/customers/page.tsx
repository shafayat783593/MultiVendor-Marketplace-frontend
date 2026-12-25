'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Customers" endpoint="/api/v1/users/customers" columns={[['Name', (r) => r.fullName],['Email', (r) => r.email],['Status', (r) => r.status]]} actions={[{ label: 'Deactivate', show: (r) => r.status === 'ACTIVE', path: (r) => `/api/v1/users/customers/${r.id}/status`, body: () => ({ status: 'SUSPENDED' }) }, { label: 'Activate', show: (r) => r.status !== 'ACTIVE', path: (r) => `/api/v1/users/customers/${r.id}/status`, body: () => ({ status: 'ACTIVE' }) }]} />;
}
