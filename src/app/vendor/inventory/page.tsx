'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Inventory" endpoint="/api/v1/inventory" edit={{ path: (r) => `/api/v1/inventory/${r.id}`, fields: [{ name: 'lowStockThreshold', label: 'Low-stock threshold' }], map: (v, r) => ({ productId: r.productId, physicalQuantity: r.physicalQuantity, lowStockThreshold: Number(v.lowStockThreshold) }) }} columns={[['Product', (r) => r.product?.name],['Physical', (r) => r.physicalQuantity],['Reserved', (r) => r.reservedQuantity],['Available', (r) => r.physicalQuantity - r.reservedQuantity],['Stock level', (r) => r.physicalQuantity - r.reservedQuantity <= r.lowStockThreshold ? 'Low' : 'OK']]} actions={[{ label: '+10', path: (r) => `/api/v1/inventory/${r.id}/adjust-stock`, body: () => ({ delta: 10 }) }, { label: '+1', path: (r) => `/api/v1/inventory/${r.id}/adjust-stock`, body: () => ({ delta: 1 }) }, { label: '-1', path: (r) => `/api/v1/inventory/${r.id}/adjust-stock`, body: () => ({ delta: -1 }) }]} />;
}
