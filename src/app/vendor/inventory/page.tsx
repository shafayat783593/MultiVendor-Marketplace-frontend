'use client';

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Vendor</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Inventory</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Track stock and inventory movements.</p>
      </div>
      <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
        <p className="text-sm font-medium text-muted-foreground">This section is connected to the dashboard shell. API data wiring can be expanded here.</p>
      </div>
    </div>
  );
}
