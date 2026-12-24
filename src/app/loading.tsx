import { Loader2, Store } from 'lucide-react';

/** Root loading.tsx — shown while the app shell hydrates. */
export default function RootLoading() {
  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 bg-background px-4">
      <span className="relative grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground shadow-lg shadow-accent/25">
        <Store className="size-7" />
        <span className="absolute -inset-1.5 animate-ping rounded-2xl bg-accent/20" aria-hidden />
      </span>
      <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-accent" />
        Loading…
      </p>
    </div>
  );
}
