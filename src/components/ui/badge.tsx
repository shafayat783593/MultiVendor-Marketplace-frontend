import type * as React from 'react';
import { cn } from '@/lib/utils';

const tones = {
  neutral: 'bg-secondary text-secondary-foreground',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-destructive/12 text-destructive',
  brand: 'bg-accent text-accent-foreground',
};

export function Badge({
  tone = 'neutral',
  className,
  ...props
}: React.ComponentProps<'span'> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

const toneFor: Record<string, keyof typeof tones> = {
  ACTIVE: 'success',
  APPROVED: 'success',
  PAID: 'success',
  DELIVERED: 'success',
  FULFILLED: 'success',
  COMPLETED: 'success',
  PENDING: 'warning',
  REQUESTED: 'warning',
  PROCESSING: 'brand',
  CONFIRMED: 'brand',
  SHIPPED: 'brand',
  IN_TRANSIT: 'brand',
  RECEIVED: 'brand',
  REJECTED: 'danger',
  SUSPENDED: 'danger',
  CANCELLED: 'danger',
  FAILED: 'danger',
  EXPIRED: 'danger',
  LOW: 'danger',
};

export const statusLabel = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase().replaceAll('_', ' ');

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return <span className="text-muted-foreground">-</span>;
  return <Badge tone={toneFor[status] ?? 'neutral'}>{statusLabel(status)}</Badge>;
}
