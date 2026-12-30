'use client';

import { ArrowRight, Percent } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

interface DiscountRange {
  label: string;
  value: string;
  min: number;
  max: number;
}

const RANGES: DiscountRange[] = [
  { label: '0-20%', value: '0-20', min: 0, max: 20 },
  { label: '20-40%', value: '20-40', min: 20, max: 40 },
  { label: '40-60%', value: '40-60', min: 40, max: 60 },
  { label: '60-80%', value: '60-80', min: 60, max: 80 },
  { label: '80-100%', value: '80-100', min: 80, max: 100 },
];

interface DiscountRangesProps {
  className?: string;
}

export function DiscountRanges({ className }: DiscountRangesProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const active = searchParams.get('discount') ?? '';

  return (
    <section
      className={cn('border-y-2 border-border bg-card py-12', className)}
      aria-label="Discount ranges"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Percent className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Discount Ranges
              </h2>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Filter products by discount slab
              </p>
            </div>
          </div>
          <div className="h-1 w-24 rounded-full bg-primary sm:hidden" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {RANGES.map((range) => {
            const isActive = active === range.value;
            return (
              <button
                key={range.value}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (isActive) {
                    params.delete('discount');
                  } else {
                    params.set('discount', range.value);
                  }
                  router.replace(`${pathname}?${params.toString()}`, {
                    scroll: false,
                  });
                }}
                className={cn(
                  'group flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-5 text-center transition-all duration-200',
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground shadow-md'
                    : 'border-border bg-background text-foreground hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md'
                )}
                aria-pressed={isActive}
              >
                <span className="text-lg font-extrabold tracking-tight">{range.label}</span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    isActive ? 'text-primary-foreground/85' : 'text-muted-foreground'
                  )}
                >
                  {range.min === 0 ? 'Up to' : `${range.min}%`}–{range.max}%
                </span>
                <span
                  className={cn(
                    'mt-1 inline-flex items-center gap-1 text-[11px] font-bold',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-primary opacity-0 transition-opacity group-hover:opacity-100'
                  )}
                >
                  Shop now <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
