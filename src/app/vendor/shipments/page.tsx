'use client';

import { Plus } from 'lucide-react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Page, useData } from '@/lib/api';

export default function Shipments() {
  const { data, isPending, isError } = useData<Page>('/shipments', { limit: 100 });
  const orders = useData<Page>('/seller-orders', { limit: 100 });
  const open = (orders.data?.data ?? []).filter(
    (o) => ['CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status) && !o.shipment,
  );
  return (
    <>
      <PageHeader title="Shipments">
        <FormDialog
          title="Create shipment"
          trigger={
            <Button disabled={!open.length}>
              <Plus />
              New shipment
            </Button>
          }
          request={(v) => ({ path: '/shipments', body: v })}
        >
          <Field label="Order">
            <NativeSelect name="sellerOrderId" required>
              {open.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order?.orderNumber}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Courier">
            <Input name="carrierName" required placeholder="Pathao, RedX, Steadfast" />
          </Field>
          <Field label="Tracking number">
            <Input name="trackingReference" required />
          </Field>
        </FormDialog>
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        empty="No shipments yet."
        searchText={(s) =>
          `${s.sellerOrder?.order?.orderNumber} ${s.trackingReference} ${s.carrierName}`
        }
        columns={[
          { header: 'Order', cell: (s) => <b>{s.sellerOrder?.order?.orderNumber}</b> },
          { header: 'Courier', cell: (s) => s.carrierName },
          { header: 'Tracking', cell: (s) => s.trackingReference },
          { header: 'Status', cell: (s) => <StatusBadge status={s.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (s) =>
              s.status !== 'DELIVERED' && (
                <FormDialog
                  title="Update shipment"
                  trigger={
                    <Button size="sm" variant="outline">
                      Update
                    </Button>
                  }
                  request={(v) => ({ path: `/shipments/${s.id}/status`, method: 'PATCH', body: v })}
                >
                  <Field label="Status">
                    <NativeSelect name="status">
                      {s.status !== 'IN_TRANSIT' && <option>IN_TRANSIT</option>}
                      <option>DELIVERED</option>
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
