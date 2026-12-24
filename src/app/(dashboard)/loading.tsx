import { Loader2 } from 'lucide-react';

/** Dashboard loading.tsx — shown while dashboard routes resolve. */
export default function DashboardLoading() {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="size-8 animate-spin text-accent" />
      <p className="text-sm font-medium text-muted-foreground">Loading dashboard…</p>
    </div>
  );
}
