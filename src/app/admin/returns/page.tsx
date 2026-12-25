'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Returns" endpoint="/api/v1/return-requests" columns={[['Product', (r) => r.orderItem?.product?.name],['Qty', (r) => r.quantity],['Reason', (r) => r.reason],['Status', (r) => r.status]]} />;
}
