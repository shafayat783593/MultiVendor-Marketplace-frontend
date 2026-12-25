'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/apiClient';

export default function Page() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', 'seller'],
    queryFn: () => apiFetch<{ data: Record<string, unknown> }>('/api/v1/analytics/seller'),
  });
  const stats = Object.entries(data?.data ?? {}).filter(([, v]) => typeof v !== 'object');
  const byStatus = Object.entries((data?.data?.orderStatusBreakdown ?? {}) as Record<string, number>);
  const max = Math.max(1, ...byStatus.map(([, n]) => n));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Sales analytics</h1>
      {isLoading && <p>Loading…</p>}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-border bg-card p-4">
            <dt className="text-sm capitalize text-muted-foreground">{k.replace('Bdt', ' (BDT)').replace(/([A-Z])/g, ' $1')}</dt>
            <dd className="mt-1 text-2xl font-bold">{String(v)}</dd>
          </div>
        ))}
      </dl>
      {byStatus.map(([name, n]) => (
        <div key={name} className="text-sm">
          <p>{name}: {n}</p>
          <div className="h-2 rounded bg-primary" style={{ width: `${(n / max) * 100}%` }} />
        </div>
      ))}
    </div>
  );
}
