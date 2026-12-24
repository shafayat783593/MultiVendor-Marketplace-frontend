'use client';

import { useQuery } from '@tanstack/react-query';
import { getOrders } from '@/api/orders.api';
import { formatMoney } from '@/lib/formatMoney';

export default function CustomerOrdersPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['my-orders', { limit: 20 }],
    queryFn: () => getOrders({ page: 1, limit: 20 }),
  });
  const rawOrders = data?.data ?? data;
  const orders = Array.isArray(rawOrders)
    ? rawOrders
    : Array.isArray((rawOrders as any)?.data)
      ? (rawOrders as any).data
      : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">My Orders</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">All your orders from the marketplace API.</p>
      </div>

      <div className="rounded-2xl border-2 border-border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/40 text-left">
              <tr>
                <th className="px-5 py-3 font-bold">Order ID</th>
                <th className="px-5 py-3 font-bold">Status</th>
                <th className="px-5 py-3 font-bold">Payment</th>
                <th className="px-5 py-3 font-bold">Total</th>
                <th className="px-5 py-3 font-bold">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td className="px-5 py-10 text-muted-foreground" colSpan={5}>Loading orders...</td></tr>
              ) : error ? (
                <tr><td className="px-5 py-10 text-destructive" colSpan={5}>Failed to load orders.</td></tr>
              ) : orders.length === 0 ? (
                <tr><td className="px-5 py-10 text-muted-foreground" colSpan={5}>No orders found.</td></tr>
              ) : (
                orders.map((order: any) => (
                  <tr key={order.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold text-foreground">#{String(order.id).slice(0, 8)}</td>
                    <td className="px-5 py-3"><span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{order.status ?? 'PENDING'}</span></td>
                    <td className="px-5 py-3 text-muted-foreground">{order.paymentStatus ?? '-'}</td>
                    <td className="px-5 py-3 font-semibold">{formatMoney(Number(order.totalAmountBdt ?? order.totalAmount ?? 0))}</td>
                    <td className="px-5 py-3 text-muted-foreground">{order.createdAt ? new Date(order.createdAt).toLocaleString() : '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
