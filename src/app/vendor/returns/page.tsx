'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Returns" endpoint="/api/v1/return-requests" columns={[['Product', (r) => r.orderItem?.product?.name],['Qty', (r) => r.quantity],['Reason', (r) => r.reason],['Status', (r) => r.status]]} actions={[{ label: 'Approve', show: (r) => r.status === 'REQUESTED', path: (r) => `/api/v1/return-requests/${r.id}/status`, body: () => ({ status: 'APPROVED' }) }, { label: 'Reject', show: (r) => r.status === 'REQUESTED', path: (r) => `/api/v1/return-requests/${r.id}/status`, body: () => ({ status: 'REJECTED' }) }, { label: 'Received', show: (r) => r.status === 'APPROVED', path: (r) => `/api/v1/return-requests/${r.id}/status`, body: () => ({ status: 'RECEIVED' }) }, { label: 'Restock', show: (r) => r.status === 'RECEIVED', path: (r) => `/api/v1/return-requests/${r.id}/status`, body: () => ({ status: 'COMPLETED', isResellable: true }) }, { label: 'Close without restock', show: (r) => r.status === 'RECEIVED', path: (r) => `/api/v1/return-requests/${r.id}/status`, body: () => ({ status: 'COMPLETED', isResellable: false }) }]} />;
}
