'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Orders" endpoint="/api/v1/seller-orders" columns={[['Order', (r) => r.order?.orderNumber],['Customer', (r) => r.order?.customer?.fullName],['Total (BDT)', (r) => r.totalBdt],['Status', (r) => r.status]]} actions={[{ label: 'Confirm', show: (r) => r.status === 'PENDING', path: (r) => `/api/v1/seller-orders/${r.id}/status`, body: () => ({ status: 'CONFIRMED' }) }, { label: 'Process', show: (r) => r.status === 'CONFIRMED', path: (r) => `/api/v1/seller-orders/${r.id}/status`, body: () => ({ status: 'PROCESSING' }) }, { label: 'Ship', show: (r) => r.status === 'PROCESSING', path: (r) => `/api/v1/seller-orders/${r.id}/status`, body: () => ({ status: 'SHIPPED' }) }, { label: 'Deliver', show: (r) => r.status === 'SHIPPED', path: (r) => `/api/v1/seller-orders/${r.id}/status`, body: () => ({ status: 'DELIVERED' }) }, { label: 'Cancel', show: (r) => ['PENDING', 'CONFIRMED'].includes(r.status), path: (r) => `/api/v1/seller-orders/${r.id}/status`, body: () => ({ status: 'CANCELLED' }) }]} />;
}
