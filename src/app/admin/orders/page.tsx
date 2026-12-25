'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Orders" endpoint="/api/v1/orders" columns={[['Order', (r) => r.orderNumber],['Customer', (r) => r.customer?.fullName],['Total (BDT)', (r) => r.totalBdt],['Payment', (r) => r.paymentStatus],['Status', (r) => r.status]]} />;
}
