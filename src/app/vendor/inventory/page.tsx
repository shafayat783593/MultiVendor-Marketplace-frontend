'use client';

import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Page, useData } from '@/lib/api';

export default function Inventory() {
  const { data, isPending, isError } = useData<Page>('/inventory', { limit: 100 });
  return (
    <>
      <PageHeader title="Inventory" description="Stock on hand and low stock alerts." />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(i) => `${i.product?.name} ${i.product?.sku}`}
        columns={[
          {
            header: 'Product',
            cell: (i) => (
              <>
                <b>{i.product?.name}</b>
                <p className="text-xs text-muted-foreground">{i.product?.sku}</p>
              </>
            ),
          },
          { header: 'Physical', cell: (i) => i.physicalQuantity },
          { header: 'Reserved', cell: (i) => i.reservedQuantity },
          { header: 'Available', cell: (i) => <b>{i.physicalQuantity - i.reservedQuantity}</b> },
          {
            header: 'Level',
            cell: (i) =>
              i.physicalQuantity - i.reservedQuantity <= i.lowStockThreshold ? (
                <Badge tone="warning">Low stock</Badge>
              ) : (
                <Badge tone="success">OK</Badge>
              ),
          },
          {
            header: '',
            className: 'text-right whitespace-nowrap',
            cell: (i) => (
              <div className="flex justify-end gap-2">
                <FormDialog
                  title="Adjust stock"
                  description={i.product?.name}
                  trigger={
                    <Button size="sm" variant="outline">
                      Adjust
                    </Button>
                  }
                  request={(v) => ({
                    path: `/inventory/${i.id}/adjust-stock`,
                    method: 'PATCH',
                    body: { delta: Number(v.delta) },
                  })}
                >
                  <Field label="Change" hint="Use a negative number to remove stock">
                    <Input name="delta" type="number" required />
                  </Field>
                </FormDialog>
                <FormDialog
                  title="Low stock alert"
                  description={i.product?.name}
                  trigger={
                    <Button size="sm" variant="ghost">
                      Alert level
                    </Button>
                  }
                  request={(v) => ({
                    path: `/inventory/${i.id}`,
                    method: 'PATCH',
                    body: {
                      productId: i.productId,
                      lowStockThreshold: Number(v.lowStockThreshold),
                    },
                  })}
                >
                  <Field label="Alert at or below">
                    <Input
                      name="lowStockThreshold"
                      type="number"
                      min={0}
                      required
                      defaultValue={i.lowStockThreshold}
                    />
                  </Field>
                </FormDialog>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
