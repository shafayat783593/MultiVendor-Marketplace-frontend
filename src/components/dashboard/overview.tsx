'use client';

import { CircleDollarSign, ClipboardList, Package, Store, Truck, Users } from 'lucide-react';
import { type Any, useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';
import { DataTable } from './data-table';
import { BarList, PageHeader, Stats } from './widgets';
import { StatusBadge } from '@/components/ui/badge';

const breakdown = (value: Any) =>
  Array.isArray(value)
    ? value.map((r) => ({
        label: String(r.status),
        value: Number(r.count ?? r._count?._all ?? r._count ?? 0),
      }))
    : Object.entries(value ?? {}).map(([label, n]) => ({ label, value: Number(n) }));

export function AdminOverview() {
  const { data, isPending } = useData('/analytics/admin');
  return (
    <>
      <PageHeader title="Overview" description="Marketplace at a glance." />
      <Stats
        loading={isPending}
        items={[
          ['Total sales', formatMoney(data?.totalSalesBdt ?? 0), CircleDollarSign],
          ['Orders', data?.totalOrders, ClipboardList],
          ['Customers', data?.totalCustomers, Users],
          ['Vendors', data?.totalSellers, Store],
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Monthly sales"
          loading={isPending}
          format={formatMoney}
          rows={(data?.monthlySales ?? []).map((m: Any) => ({
            label: m.month,
            value: Number(m.totalSalesBdt),
          }))}
        />
        <BarList
          title="Orders by status"
          loading={isPending}
          rows={breakdown(data?.orderStatusBreakdown)}
        />
        <BarList
          title="Sales by vendor"
          loading={isPending}
          format={formatMoney}
          rows={(data?.sellerBreakdown ?? []).map((s: Any) => ({
            label: s.businessName,
            value: Number(s.totalSalesBdt),
          }))}
        />
        <BarList
          title="Payments by status"
          loading={isPending}
          rows={breakdown(data?.paymentStatusBreakdown)}
        />
      </div>
    </>
  );
}

export function VendorOverview() {
  const { data, isPending } = useData('/analytics/seller');
  return (
    <>
      <PageHeader title="Overview" description="How your store is doing." />
      <Stats
        loading={isPending}
        items={[
          ['Sales', formatMoney(data?.totalSalesBdt ?? 0), CircleDollarSign],
          ['Orders', data?.totalOrders, ClipboardList],
          ['Units sold', data?.totalQuantity, Package],
          ['Shipping', formatMoney(data?.totalShippingBdt ?? 0), Truck],
        ]}
      />
      <BarList
        title="Orders by status"
        loading={isPending}
        rows={breakdown(data?.orderStatusBreakdown)}
      />
      <h2 className="font-semibold">Recent orders</h2>
      <DataTable
        loading={isPending}
        rows={data?.recentOrders}
        empty="No orders yet."
        columns={[
          { header: 'Order', cell: (o) => <b>{o.orderNumber}</b> },
          { header: 'Total', cell: (o) => formatMoney(o.totalBdt) },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
        ]}
      />
    </>
  );
}
