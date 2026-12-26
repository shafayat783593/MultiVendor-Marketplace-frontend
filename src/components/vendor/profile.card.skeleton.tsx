'use client';

import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/shadcn.card';
import { Skeleton } from '../ui/skeleton';

interface VendorProfileCardSkeletonProps {
  className?: string;
}

export function VendorProfileCardSkeleton({
  className,
}: VendorProfileCardSkeletonProps) {
  return (
    <Card
      aria-busy="true"
      aria-label="Loading vendor profile"
      className={[
        'overflow-hidden border-2 border-border pt-0 shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Top accent bar matching VendorProfileCard */}
      <div className="h-1.5 w-full bg-primary/20" />

      <CardHeader className="gap-4 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          {/* Business icon box */}
          <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />

          <div className="space-y-2">
            {/* Business name + Status badge */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Skeleton className="h-7 w-48 rounded-lg sm:w-56" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>

            {/* Owner name + ID line */}
            <Skeleton className="h-4 w-60 rounded-md" />
          </div>
        </div>

        {/* Edit button placeholder */}
        <Skeleton className="h-9 w-28 shrink-0 rounded-xl" />
      </CardHeader>

      <Separator />

      <CardContent className="pt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InfoTileSkeleton />
          <InfoTileSkeleton />
          <InfoTileSkeleton />
          <InfoTileSkeleton />
          <InfoTileSkeleton className="sm:col-span-2" />
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="flex flex-wrap items-center justify-between gap-4 pt-5">
        <Skeleton className="h-4 w-36 rounded-md" />
        <Skeleton className="h-4 w-28 rounded-md" />
      </CardFooter>
    </Card>
  );
}

function InfoTileSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={[
        'space-y-2.5 rounded-xl border-2 border-border bg-background p-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-4 rounded-sm" />
        <Skeleton className="h-3 w-24 rounded-sm" />
      </div>
      <Skeleton className="h-4 w-3/4 rounded-md" />
    </div>
  );
}