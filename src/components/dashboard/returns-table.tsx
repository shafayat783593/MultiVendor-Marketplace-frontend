'use client';

import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { useGetMe } from '@/hooks/auth.hook';
import { type Page, useData } from '@/lib/api';
import { formatDate } from '@/lib/formatMoney';
import { DataTable } from './data-table';
import { FormDialog } from './form-dialog';
import { PageHeader } from './widgets';

const NEXT: Record<string, string[]> = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['RECEIVED'],
  RECEIVED: ['COMPLETED'],
};

export function Returns() {
  const { data: user } = useGetMe();
  const vendor = user?.role === 'VENDOR';
  const { data, isPending, isError } = useData<Page>('/return-requests', { limit: 100 });
  return (
    <>
      <PageHeader
        title="Returns"
        description={
          vendor
            ? 'Review and process customer return requests.'
            : 'Return requests across all sellers.'
        }
      />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        empty="No return requests."
        searchText={(r) =>
          `${r.sellerOrder?.order?.orderNumber} ${r.orderItem?.productNameSnapshot} ${r.status}`
        }
        columns={[
          {
            header: 'Order',
            cell: (r) => (
              <>
                <b>{r.sellerOrder?.order?.orderNumber}</b>
                <p className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</p>
              </>
            ),
          },
          { header: 'Item', cell: (r) => `${r.orderItem?.productNameSnapshot} × ${r.quantity}` },
          ...(vendor
            ? []
            : [
                {
                  header: 'Seller',
                  cell: (r: { sellerOrder?: { seller?: { businessName: string } } }) =>
                    r.sellerOrder?.seller?.businessName,
                },
              ]),
          { header: 'Reason', className: 'max-w-64 whitespace-normal', cell: (r) => r.reason },
          { header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
          ...(vendor
            ? [
                {
                  header: '',
                  className: 'text-right',
                  cell: (r: { id: string; status: string }) =>
                    NEXT[r.status] && (
                      <FormDialog
                        title="Update return"
                        trigger={
                          <Button size="sm" variant="outline">
                            Update
                          </Button>
                        }
                        request={(v) => ({
                          path: `/return-requests/${r.id}/status`,
                          method: 'PATCH',
                          body: {
                            status: v.status,
                            ...(v.isResellable ? { isResellable: v.isResellable === 'yes' } : {}),
                          },
                        })}
                      >
                        <Field label="New status">
                          <NativeSelect name="status">
                            {NEXT[r.status]?.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </NativeSelect>
                        </Field>
                        {r.status !== 'REQUESTED' && (
                          <Field label="Can the item be resold?">
                            <NativeSelect name="isResellable">
                              <option value="yes">Yes, return to stock</option>
                              <option value="no">No, damaged</option>
                            </NativeSelect>
                          </Field>
                        )}
                      </FormDialog>
                    ),
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
