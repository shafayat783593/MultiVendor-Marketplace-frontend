'use client';

import { Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Short branded loading screen that auto-dismisses quickly on first mount.
 * Respects `prefers-reduced-motion` by skipping the entrance animation.
 */
export function LoadingScreen() {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(
      () => {
        setDismissed(true);
      },
      prefersReducedMotion ? 300 : 1200
    );
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  if (!mounted) return null;
  if (dismissed) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background',
        !prefersReducedMotion ? 'fade-in duration-300' : ''
      )}
    >
      <div className="flex items-center gap-3 mb-6">
        <Package className="h-8 w-8 text-accent" aria-hidden="true" />
        <span className="text-xl font-bold text-foreground tracking-tight">
          ZappMart Electronics
        </span>
      </div>
      {!prefersReducedMotion && (
        <div className="h-px w-24 bg-accent animate-pulse" aria-label="Loading" />
      )}
      <p
        className={cn(
          'mt-4 text-sm text-muted-foreground',
          !prefersReducedMotion && 'fade-in duration-300 delay-100'
        )}
      >
        Preparing your storefront…
      </p>
    </div>
  );
}
