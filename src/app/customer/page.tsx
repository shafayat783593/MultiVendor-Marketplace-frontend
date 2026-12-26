'use client';

import { CircleDollarSign, ClipboardList, Heart, PackageCheck } from 'lucide-react';
import Link from 'next/link';
import { DataTable } from '@/components/dashboard/data-table';
import { PageHeader, Stats } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGetMe } from '@/hooks/auth.hook';
import { useWishlist } from '@/hooks/useWishlist';
import { type Page, useData } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/formatMoney';

export default function CustomerHome() {
  const { data: user } = useGetMe();
  const { data, isPending, isError } = useData<Page>('/orders', { limit: 100 });
  const wishlist = useWishlist();
  const orders = data?.data ?? [];
  const spent = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + Number(o.totalBdt), 0);
  return (
    <>
      <PageHeader
        title={`Hello, ${user?.fullName.split(' ')[0] ?? ''}`}
        description="Your orders and activity."
      >
        <Button asChild>
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </PageHeader>
      <Stats
        loading={isPending}
        items={[
          ['Orders', orders.length, ClipboardList],
          [
            'Open',
            orders.filter((o) => !['DELIVERED', 'CANCELLED', 'COMPLETED'].includes(o.status))
              .length,
            PackageCheck,
          ],
          ['Paid total', formatMoney(spent), CircleDollarSign],
          ['Wishlist', wishlist.ids.length, Heart],
        ]}
      />
      <h2 className="font-semibold">Recent orders</h2>
      <DataTable
        loading={isPending}
        error={isError}
        rows={orders.slice(0, 5)}
        empty="You have not ordered anything yet."
        columns={[
          {
            header: 'Order',
            cell: (o) => (
              <Link href="/customer/orders" className="font-semibold hover:text-primary">
                {o.orderNumber}
              </Link>
            ),
          },
          { header: 'Date', cell: (o) => formatDate(o.createdAt) },
          { header: 'Total', cell: (o) => formatMoney(o.totalBdt) },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
        ]}
      />
    </>
  );
}
