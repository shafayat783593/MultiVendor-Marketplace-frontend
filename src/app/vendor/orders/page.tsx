'use client';

import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Any, type Page, useData } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/formatMoney';

const NEXT: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
};

export default function VendorOrders() {
  const { data, isPending, isError } = useData<Page>('/seller-orders', { limit: 100 });
  return (
    <>
      <PageHeader title="Orders" description="Online orders can be processed once they are paid." />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        empty="No orders yet."
        searchText={(o) => `${o.order?.orderNumber} ${o.order?.customer?.fullName} ${o.status}`}
        columns={[
          {
            header: 'Order',
            cell: (o) => (
              <>
                <b>{o.order?.orderNumber}</b>
                <p className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</p>
              </>
            ),
          },
          {
            header: 'Customer',
            className: 'max-w-56 whitespace-normal',
            cell: (o) => (
              <>
                {o.order?.shippingName ?? o.order?.customer?.fullName}
                <p className="text-xs text-muted-foreground">{o.order?.shippingPhone}</p>
                <p className="text-xs text-muted-foreground">{o.order?.shippingAddress}</p>
              </>
            ),
          },
          {
            header: 'Items',
            cell: (o) =>
              o.items?.map((i: Any) => (
                <p key={i.id}>
                  {i.productNameSnapshot} × {i.quantity}
                </p>
              )),
          },
          { header: 'Total', cell: (o) => formatMoney(o.totalBdt) },
          { header: 'Payment', cell: (o) => <StatusBadge status={o.order?.paymentStatus} /> },
          { header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (o) =>
              NEXT[o.status] && (
                <FormDialog
                  title="Update order"
                  description={o.order?.orderNumber}
                  trigger={
                    <Button size="sm" variant="outline">
                      Update
                    </Button>
                  }
                  request={(v) => ({
                    path: `/seller-orders/${o.id}/status`,
                    method: 'PATCH',
                    body: v,
                  })}
                >
                  <Field label="New status">
                    <NativeSelect name="status">
                      {NEXT[o.status]?.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </NativeSelect>
                  </Field>
                </FormDialog>
              ),
          },
        ]}
      />
    </>
  );
}
