'use client';

import { CircleDollarSign, ClipboardList, Package, Store, Truck } from 'lucide-react';
import Link from 'next/link';
import { StatusBadge, statusLabel } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type Any, type Page, useData } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/formatMoney';
import { DataTable } from './data-table';
import { VendorReview } from './vendor-review';
import { BarList, PageHeader, Stats } from './widgets';

const breakdown = (value: Any) =>
  Array.isArray(value)
    ? value.map((r) => ({
        label: statusLabel(String(r.status)),
        value: Number(r.count ?? r._count?._all ?? r._count ?? 0),
      }))
    : Object.entries(value ?? {}).map(([label, n]) => ({
        label: statusLabel(label),
        value: Number(n),
      }));

export function AdminOverview() {
  const { data, isPending, isError } = useData('/analytics/admin');
  const pending = useData<Page>('/sellers', { status: 'PENDING', limit: 5 });
  const waiting = pending.data?.meta?.total ?? 0;
  return (
    <>
      <PageHeader title="Overview" description="Marketplace at a glance." />
      <Stats
        loading={isPending}
        items={[
          ['Total revenue', isError ? '—' : formatMoney(data?.totalSalesBdt), CircleDollarSign],
          ['Total orders', data?.totalOrders ?? '—', ClipboardList],
          ['Active vendors', data?.activeSellers ?? '—', Store],
          ['Total products', data?.totalProducts ?? '—', Package],
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">
          Vendors waiting for approval{waiting > 0 && ` (${waiting})`}
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/vendors">All vendors</Link>
        </Button>
      </div>
      <DataTable
        loading={pending.isPending}
        error={pending.isError}
        rows={pending.data?.data}
        empty="No one is waiting. New applications show up here."
        columns={[
          {
            header: 'Business',
            cell: (s) => (
              <>
                <b>{s.businessName}</b>
                <p className="text-xs text-muted-foreground">{s.ownerName}</p>
              </>
            ),
          },
          { header: 'Trade licence', cell: (s) => s.tradeLicenseNo ?? '—' },
          { header: 'Applied', cell: (s) => formatDate(s.createdAt) },
          { header: '', className: 'text-right', cell: (s) => <VendorReview s={s} /> },
        ]}
      />
    </>
  );
}

export function AdminAnalytics() {
  const { data, isPending, isError } = useData('/analytics/admin');
  return (
    <>
      <PageHeader title="Analytics" description="Sales leave out cancelled and expired orders." />
      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Monthly sales"
          loading={isPending}
          error={isError}
          format={formatMoney}
          rows={(data?.monthlySales ?? []).map((m: Any) => ({
            label: m.month,
            value: Number(m.totalSalesBdt),
          }))}
        />
        <BarList
          title="Orders by status"
          loading={isPending}
          error={isError}
          rows={breakdown(data?.orderStatusBreakdown)}
        />
        <BarList
          title="Sales by vendor"
          loading={isPending}
          error={isError}
          format={formatMoney}
          rows={(data?.sellerBreakdown ?? []).map((s: Any) => ({
            label: s.businessName,
            value: Number(s.totalSalesBdt),
          }))}
        />
        <BarList
          title="Payments by status"
          loading={isPending}
          error={isError}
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
