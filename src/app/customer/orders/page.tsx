'use client';

import Link from 'next/link';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PayButtons } from '@/components/dashboard/pay-buttons';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, type Page, useData } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/formatMoney';

const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

function Progress({ status }: { status: string }) {
  const at = STEPS.indexOf(status);
  if (at < 0) return null;
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label={`Status: ${status}`}>
      {STEPS.map((s, i) => (
        <li key={s}>
          <div className={`h-1.5 rounded-full ${i <= at ? 'bg-primary' : 'bg-muted'}`} />
          <span
            className={`hidden text-[10px] sm:block ${i <= at ? 'font-medium' : 'text-muted-foreground'}`}
          >
            {s.toLowerCase()}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function Orders() {
  const { data, isPending, isError } = useData<Page>('/orders', { limit: 100 });
  const returns = useData<Page>('/return-requests', { limit: 100 });
  return (
    <>
      <PageHeader title="My orders" />
      {isPending && [1, 2, 3].map((n) => <Skeleton key={n} className="h-48 rounded-2xl" />)}
      {isError && <p className="text-sm text-destructive">Could not load orders.</p>}
      {data?.data.length === 0 && (
        <Card className="space-y-3 p-10 text-center">
          <p className="text-muted-foreground">No orders yet.</p>
          <Button asChild>
            <Link href="/shop">Browse products</Link>
          </Button>
        </Card>
      )}
      {data?.data.map((o) => {
        const unpaid =
          o.paymentMethod === 'ONLINE_GATEWAY' &&
          o.paymentStatus !== 'PAID' &&
          o.status !== 'CANCELLED';
        const cancellable =
          o.status !== 'CANCELLED' &&
          o.sellerOrders?.every((s: Any) => s.status === 'PENDING' || s.status === 'CONFIRMED');
        return (
          <Card key={o.id} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 p-4">
              <div>
                <p className="font-semibold">{o.orderNumber}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(o.createdAt)} ·{' '}
                  {o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online'}
                </p>
              </div>
              <StatusBadge status={o.status} />
              <StatusBadge status={o.paymentStatus} />
              <p className="ml-auto text-lg font-bold">{formatMoney(o.totalBdt)}</p>
            </div>
            <div className="space-y-5 p-4">
              {o.sellerOrders?.map((s: Any) => (
                <div key={s.id} className="space-y-3">
                  <p className="text-sm font-semibold">{s.seller?.businessName}</p>
                  <Progress status={s.status} />
                  {s.shipment && (
                    <p className="text-xs text-muted-foreground">
                      {s.shipment.carrierName} · tracking {s.shipment.trackingReference}
                    </p>
                  )}
                  {s.items?.map((i: Any) => {
                    const request = returns.data?.data.find((r) => r.orderItemId === i.id);
                    return (
                      <div
                        key={i.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <Link href={`/products/${i.productId}`} className="hover:text-primary">
                          {i.productNameSnapshot} × {i.quantity}
                        </Link>
                        <span className="flex items-center gap-2">
                          {formatMoney(i.lineTotalBdt)}
                          {request ? (
                            <StatusBadge status={request.status} />
                          ) : (
                            s.status === 'DELIVERED' && (
                              <FormDialog
                                title="Request a return"
                                description={i.productNameSnapshot}
                                submit="Send request"
                                success="Return requested"
                                trigger={
                                  <Button size="sm" variant="ghost">
                                    Return
                                  </Button>
                                }
                                request={(v) => ({
                                  path: '/return-requests',
                                  body: {
                                    sellerOrderId: s.id,
                                    orderItemId: i.id,
                                    quantity: Number(v.quantity),
                                    reason: v.reason,
                                  },
                                })}
                              >
                                <Field label="Quantity">
                                  <Input
                                    name="quantity"
                                    type="number"
                                    min={1}
                                    max={i.quantity}
                                    defaultValue={1}
                                    required
                                  />
                                </Field>
                                <Field label="Reason">
                                  <Textarea name="reason" minLength={5} required rows={3} />
                                </Field>
                              </FormDialog>
                            )
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
              {(unpaid || cancellable) && (
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                  {unpaid && <PayButtons orderId={o.id} />}
                  {cancellable && (
                    <FormDialog
                      destructive
                      title="Cancel this order?"
                      description={o.orderNumber}
                      submit="Cancel order"
                      success="Order cancelled"
                      trigger={
                        <Button size="sm" variant="outline">
                          Cancel order
                        </Button>
                      }
                      request={() => ({ path: `/orders/${o.id}/cancel` })}
                    />
                  )}
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </>
  );
}
