'use client';

import Link from 'next/link';
import { Package, Receipt, Warehouse, BarChart3, ArrowRight } from 'lucide-react';
import { useGetMe } from '@/hooks/auth.hook';

const cards = [
  { label: 'Products', href: '/vendor/products', icon: Package, desc: 'Manage your products' },
  { label: 'Orders', href: '/vendor/orders', icon: Receipt, desc: 'Track vendor orders' },
  { label: 'Inventory', href: '/vendor/inventory', icon: Warehouse, desc: 'Stock and movements' },
  { label: 'Analytics', href: '/vendor/analytics', icon: BarChart3, desc: 'Sales performance' },
];

export default function VendorDashboardPage() {
  const { data: user } = useGetMe();
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Vendor Dashboard</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Welcome{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
        </h1>
        <p className="mt-2 text-sm font-medium text-muted-foreground">Manage your store, products, orders and inventory.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => { const Icon = card.icon; return (
          <Link key={card.label} href={card.href} className="group rounded-2xl border-2 border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15"><Icon className="h-5 w-5" /></span>
            <p className="mt-4 text-sm font-bold text-foreground">{card.label}</p>
            <p className="mt-1 text-xs font-medium text-muted-foreground">{card.desc}</p>
            <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">Open <ArrowRight className="h-3.5 w-3.5" /></p>
          </Link>
        );})}
      </div>
    </div>
  );
}
