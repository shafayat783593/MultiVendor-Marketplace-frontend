'use client';

import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Root error.tsx — catches unexpected render/runtime errors. */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {error?.message || 'An unexpected error occurred while rendering this page.'}
        </p>
        {error?.digest && (
          <p className="text-xs text-muted-foreground/70">Ref: {error.digest}</p>
        )}
      </div>
      <div className="flex gap-2">
        <Button onClick={reset} variant="outline">
          <RefreshCw className="mr-2 size-4" />
          Try again
        </Button>
        <Button asChild>
          <Link href="/">
            <Home className="mr-2 size-4" />
            Back to store
          </Link>
        </Button>
      </div>
    </div>
  );
}
