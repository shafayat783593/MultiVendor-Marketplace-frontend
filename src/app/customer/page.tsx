'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, ShoppingCart, Heart, Truck, ArrowRight } from 'lucide-react';
import { getOrders } from '@/api/orders.api';
import { useGetMe } from '@/hooks/auth.hook';
import { formatMoney } from '@/lib/formatMoney';

export default function CustomerDashboardPage() {
  const { data: user } = useGetMe();
  const { data: ordersRes, isLoading } = useQuery({
    queryKey: ['my-orders', { limit: 5 }],
    queryFn: () => getOrders({ page: 1, limit: 5 }),
  });

  const rawOrders = ordersRes?.data ?? ordersRes;
  const orders = Array.isArray(rawOrders)
    ? rawOrders
    : Array.isArray((rawOrders as any)?.data)
      ? (rawOrders as any).data
      : [];

  const cards = [
    { label: 'My Orders', href: '/customer/orders', icon: Package, value: orders.length ? `${orders.length}+` : '0' },
    { label: 'Cart', href: '/customer/cart', icon: ShoppingCart, value: 'View' },
    { label: 'Wishlist', href: '/customer/wishlist', icon: Heart, value: 'Saved' },
    { label: 'Track Order', href: '/customer/track', icon: Truck, value: 'Track' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer Dashboard</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Welcome back{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
        </h1>
        <p className="mt-2 text-sm font-medium text-muted-foreground">
          Manage your orders, cart, wishlist and profile from here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group rounded-2xl border-2 border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-lg font-extrabold text-foreground">{card.value}</span>
              </div>
              <p className="mt-4 text-sm font-bold text-foreground">{card.label}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border-2 border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">Recent Orders</h2>
            <p className="text-sm font-medium text-muted-foreground">Your latest orders from the API.</p>
          </div>
          <Link href="/customer/orders" className="rounded-full border-2 border-border px-4 py-2 text-sm font-bold text-foreground hover:border-primary hover:text-primary">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted/40 text-left">
              <tr>
                <th className="px-5 py-3 font-bold text-foreground">Order</th>
                <th className="px-5 py-3 font-bold text-foreground">Status</th>
                <th className="px-5 py-3 font-bold text-foreground">Total</th>
                <th className="px-5 py-3 font-bold text-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td className="px-5 py-8 text-muted-foreground" colSpan={4}>Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td className="px-5 py-8 text-muted-foreground" colSpan={4}>No orders yet. <Link href="/shop" className="font-bold text-primary hover:underline">Start shopping</Link></td></tr>
              ) : (
                orders.map((order: any) => (
                  <tr key={order.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold text-foreground">#{String(order.id).slice(0, 8)}</td>
                    <td className="px-5 py-3"><span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{order.status ?? 'PENDING'}</span></td>
                    <td className="px-5 py-3 font-semibold text-foreground">{formatMoney(Number(order.totalAmountBdt ?? order.totalAmount ?? 0))}</td>
                    <td className="px-5 py-3 text-muted-foreground">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}</td>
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
