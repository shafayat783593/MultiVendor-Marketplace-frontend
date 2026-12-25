'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch } from '@/lib/apiClient';

export default function VendorsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['vendors'], queryFn: () => apiFetch<{ data: { id: string; businessName: string }[] }>('/api/v1/storefront/vendors') });
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Vendors</h1>
      {!data?.data.length && <p className="text-muted-foreground">{isLoading ? 'Loading…' : 'No vendors to show yet.'}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.data.map((v) => (
          <Link key={v.id} href={`/vendors/${v.id}`} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover:border-primary">
            <span className="grid size-12 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">{v.businessName[0]}</span>
            <span className="font-semibold">{v.businessName}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
