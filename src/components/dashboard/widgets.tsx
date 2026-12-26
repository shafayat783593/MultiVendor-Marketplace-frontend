'use client';

import type { LucideIcon } from 'lucide-react';
import CountUp from '@/components/react-bits/CountUp';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function Stats({
  items,
  loading,
}: {
  items: [string, React.ReactNode, LucideIcon][];
  loading?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value, Icon]) => (
        <Card key={label} className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</p>
            <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Icon className="size-4" />
            </span>
          </div>
          {loading ? (
            <Skeleton className="mt-3 h-7 w-24" />
          ) : (
            <p className="mt-2 text-xl font-bold sm:text-2xl">
              {typeof value === 'number' ? (
                <CountUp to={value} duration={1.2} separator="," />
              ) : (
                value
              )}
            </p>
          )}
        </Card>
      ))}
    </div>
  );
}

/** Horizontal bars: enough for a handful of categories, no chart library needed. */
export function BarList({
  title,
  rows,
  loading,
  format = String,
}: {
  title: string;
  rows: { label: string; value: number }[];
  loading?: boolean;
  format?: (v: number) => string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading && [1, 2, 3].map((n) => <Skeleton key={n} className="h-8" />)}
        {!loading && !rows.length && <p className="text-sm text-muted-foreground">No data yet.</p>}
        {rows.map((r) => (
          <div key={r.label}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="truncate">{r.label}</span>
              <b>{format(r.value)}</b>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div
                className="h-2 rounded-full bg-primary"
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
