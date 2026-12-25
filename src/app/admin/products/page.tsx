'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Products" endpoint="/api/v1/products/all" actions={[{ label: 'Deactivate', show: (r) => r.status === 'ACTIVE', path: (r) => `/api/v1/products/${r.id}/moderate`, body: () => ({ status: 'INACTIVE' }) }, { label: 'Activate', show: (r) => r.status !== 'ACTIVE', path: (r) => `/api/v1/products/${r.id}/moderate`, body: () => ({ status: 'ACTIVE' }) }]} columns={[['Name', (r) => r.name],['SKU', (r) => r.sku],['Price (BDT)', (r) => r.priceBdt],['Status', (r) => r.status]]} />;
}
