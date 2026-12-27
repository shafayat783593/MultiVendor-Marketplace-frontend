'use client';

import { Eye } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { type Any, type Page, useData } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/formatMoney';
import { DataTable } from './data-table';
import { PageHeader, StatusFilter } from './widgets';

export function AdminOrders() {
  const [status, setStatus] = useState('');
  const { data, isPending, isError } = useData<Page>('/orders', {
    limit: 100,
    status: status || undefined,
  });
  return (
    <>
      <PageHeader title="Orders" description="Every order on the marketplace (latest 100)." />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(o) =>
          `${o.orderNumber} ${o.customer?.fullName} ${o.status} ${o.paymentStatus}`
        }
        empty="No orders found."
        toolbar={
          <StatusFilter
            value={status}
            onChange={setStatus}
            options={['PENDING', 'PARTIALLY_FULFILLED', 'FULFILLED', 'CANCELLED', 'EXPIRED']}
          />
        }
        columns={[
          {
            header: 'Order',
            cell: (o) => (
              <>
                <b>{o.orderNumber}</b>
                <p className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</p>
              </>
            ),
          },
          { header: 'Customer', cell: (o) => o.customer?.fullName },
          { header: 'Total', cell: (o) => formatMoney(o.totalBdt) },
          { header: 'Method', cell: (o) => (o.paymentMethod === 'COD' ? 'Cash' : 'Online') },
          { header: 'Payment', cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (o) => (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`View ${o.orderNumber}`}>
                    <Eye />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle>{o.orderNumber}</DialogTitle>
                  <DialogDescription>
                    {[o.shippingName, o.shippingPhone, o.shippingAddress]
                      .filter(Boolean)
                      .join(' · ')}
                  </DialogDescription>
                  {o.sellerOrders?.map((s: Any) => (
                    <div key={s.id} className="rounded-xl border border-border p-3 text-sm">
                      <p className="mb-2 flex items-center justify-between font-semibold">
                        {s.seller?.businessName}
                        <StatusBadge status={s.status} />
                      </p>
                      {s.items?.map((i: Any) => (
                        <p key={i.id} className="flex justify-between gap-3 text-muted-foreground">
                          <span>
                            {i.productNameSnapshot} × {i.quantity}
                          </span>
                          <span>{formatMoney(i.lineTotalBdt)}</span>
                        </p>
                      ))}
                    </div>
                  ))}
                </DialogContent>
              </Dialog>
            ),
          },
        ]}
      />
    </>
  );
}
