'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

// biome-ignore lint/suspicious/noExplicitAny: API response
type Any = any;

export default function CartPage() {
  const router = useRouter();
  const client = useQueryClient();
  const cart = useQuery({ queryKey: ['cart'], queryFn: () => apiFetch<Any>('/api/v1/cart') });
  const act = useMutation({
    mutationFn: (v: { path: string; method: 'POST' | 'PATCH' | 'DELETE'; body?: object }) =>
      apiFetch<Any>(v.path, { method: v.method, body: v.body ?? {} }),
    onSuccess: async (d, v) => {
      client.invalidateQueries();
      if (v.method === 'POST' && (v.body as Any).paymentMethod === 'ONLINE_GATEWAY') {
        try {
          const pay = await apiFetch<Any>(`/api/v1/gateway/init/${d.data.id}`, { method: 'POST', body: {} });
          window.location.assign(pay.data.url);
        } catch (e) { toast.error(getApiErrorMessage(e)); router.push('/customer/orders'); }
        return;
      }
      if (v.method === 'POST') { toast.success('Order placed'); router.push('/customer/orders'); }
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });
  const items: Any[] = cart.data?.data?.items ?? [];
  const subtotal = items.reduce((s, i) => s + Number(i.product?.priceBdt ?? 0) * i.quantity, 0);
  const set = (id: string, quantity: number) =>
    act.mutate({ path: `/api/v1/cart/items/${id}`, method: quantity ? 'PATCH' : 'DELETE', body: { quantity } });

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Cart</h1>
      {!items.length && <p className="text-muted-foreground">{cart.isLoading ? 'Loading…' : 'Your cart is empty.'}</p>}
      {items.map((i) => (
        <div key={i.productId} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
          <div>
            <p className="font-medium">{i.product?.name}</p>
            <p className="text-sm text-muted-foreground">BDT {i.product?.priceBdt}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Decrease quantity" className="size-8 rounded-md border border-border" onClick={() => set(i.productId, i.quantity - 1)}>−</button>
            {i.quantity}
            <button type="button" aria-label="Increase quantity" className="size-8 rounded-md border border-border" onClick={() => set(i.productId, i.quantity + 1)}>+</button>
          </div>
        </div>
      ))}
      {items.length > 0 && (
        <form
          className="space-y-3 rounded-xl border border-border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const shippingAddress = String(new FormData(e.currentTarget).get('address'));
            act.mutate({ path: '/api/v1/orders', method: 'POST', body: { shippingAddress, paymentMethod: String(new FormData(e.currentTarget).get('method')) } });
          }}
        >
          <p className="font-semibold">Subtotal: BDT {subtotal.toFixed(2)} (shipping is added per seller)</p>
          <textarea name="address" required minLength={5} placeholder="Delivery address" aria-label="Delivery address" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
          <select name="method" aria-label="Payment method" className="w-full rounded-lg border border-border bg-background p-2 text-sm">
            <option value="COD">Cash on delivery</option>
            <option value="ONLINE_GATEWAY">Pay online (SSLCommerz)</option>
          </select>
          <button type="submit" disabled={act.isPending} className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground">Place order</button>
        </form>
      )}
    </div>
  );
}
