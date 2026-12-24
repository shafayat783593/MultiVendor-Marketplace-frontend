'use client';

import Link from 'next/link';
import { AlertTriangle, RefreshCw, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Dashboard error.tsx — catches errors inside dashboard routes. */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">Dashboard error</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {error?.message || 'This section failed to load.'}
        </p>
        {error?.digest && (
          <p className="text-xs text-muted-foreground/70">Ref: {error.digest}</p>
        )}
      </div>
      <div className="flex gap-2">
        <Button onClick={reset} variant="outline">
          <RefreshCw className="mr-2 size-4" />
          Retry
        </Button>
        <Button asChild>
          <Link href="/">
            <LayoutDashboard className="mr-2 size-4" />
            Overview
          </Link>
        </Button>
      </div>
    </div>
  );
}
