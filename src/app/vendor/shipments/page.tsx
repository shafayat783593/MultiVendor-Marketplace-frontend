'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Shipments" endpoint="/api/v1/shipments" columns={[['Carrier', (r) => r.carrierName],['Tracking', (r) => r.trackingReference],['Status', (r) => r.status]]} create={{ label: 'Add shipment', path: '/api/v1/shipments', fields: [{ name: 'sellerOrderId', label: 'Order', from: '/api/v1/seller-orders' }, { name: 'carrierName', label: 'Carrier' }, { name: 'trackingReference', label: 'Tracking reference' }] }} actions={[{ label: 'In transit', show: (r) => ['PENDING', 'LABEL_CREATED'].includes(r.status), path: (r) => `/api/v1/shipments/${r.id}/status`, body: () => ({ status: 'IN_TRANSIT' }) }, { label: 'Delivered', show: (r) => r.status === 'IN_TRANSIT', path: (r) => `/api/v1/shipments/${r.id}/status`, body: () => ({ status: 'DELIVERED' }) }]} />;
}
