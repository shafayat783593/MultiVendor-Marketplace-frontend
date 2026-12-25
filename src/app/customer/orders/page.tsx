'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

// biome-ignore lint/suspicious/noExplicitAny: API response
type Any = any;
const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function OrdersPage() {
  const client = useQueryClient();
  const orders = useQuery({ queryKey: ['my-orders'], queryFn: () => apiFetch<Any>('/api/v1/orders') });
  const returns = useQuery({ queryKey: ['my-returns'], queryFn: () => apiFetch<Any>('/api/v1/return-requests') });
  const act = useMutation({
    mutationFn: (v: { path: string; body: object }) => apiFetch(v.path, { method: 'POST', body: v.body }),
    onSuccess: () => { toast.success('Request sent'); client.invalidateQueries(); },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });
  const list: Any[] = orders.data?.data?.data ?? [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">My orders</h1>
      <a href="/customer/become-seller" className="text-sm text-primary underline">Want to sell here? Apply as a seller</a>
      {!list.length && <p className="text-muted-foreground">{orders.isLoading ? 'Loading…' : 'No orders yet.'}</p>}
      {list.map((o) => (
        <section key={o.id} className="space-y-4 rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{o.orderNumber}, BDT {o.totalBdt}</p>
            {o.status === 'PENDING' && o.sellerOrders.every((s: Any) => ['PENDING', 'CONFIRMED'].includes(s.status)) && (
              <button type="button" className="text-sm text-destructive underline" onClick={() => act.mutate({ path: `/api/v1/orders/${o.id}/cancel`, body: {} })}>Cancel order</button>
            )}
          </div>
          {o.sellerOrders.map((s: Any) => (
            <div key={s.id} className="space-y-2 border-t border-border pt-3 text-sm">
              <p className="font-medium">{s.seller?.businessName}: {s.status}</p>
              <div className="flex gap-1" aria-hidden>
                {STEPS.map((step, n) => <span key={step} className={`h-1.5 flex-1 rounded ${n <= STEPS.indexOf(s.status) ? 'bg-primary' : 'bg-muted'}`} />)}
              </div>
              {s.shipment && <p className="text-muted-foreground">{s.shipment.carrierName} {s.shipment.trackingReference} ({s.shipment.status})</p>}
              {s.items.map((i: Any) => {
                const request = returns.data?.data?.data?.find((r: Any) => r.orderItemId === i.id);
                return (
                  <div key={i.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{i.productNameSnapshot} × {i.quantity}</span>
                    {request && <span>Return: {request.status}</span>}
                    {!request && s.status === 'DELIVERED' && (
                      <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const reason = String(new FormData(e.currentTarget).get('reason'));
                          act.mutate({ path: '/api/v1/return-requests', body: { sellerOrderId: s.id, orderItemId: i.id, quantity: i.quantity, reason } });
                        }}
                      >
                        <input name="reason" required minLength={5} placeholder="Why are you returning it?" aria-label="Return reason" className="rounded-md border border-border bg-background px-2 py-1" />
                        <button type="submit" className="rounded-md border border-border px-3">Request return</button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
