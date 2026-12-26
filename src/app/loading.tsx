import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-8"
      role="status"
      aria-label="Loading"
    >
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-48 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
