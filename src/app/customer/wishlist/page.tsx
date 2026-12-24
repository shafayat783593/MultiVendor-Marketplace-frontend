'use client';

import Link from 'next/link';
import { useMarketStore } from '@/hooks/useMarketStore';
import { Button } from '@/components/ui/button';

export default function CustomerWishlistPage() {
  const { wishlist, toggleWishlist } = useMarketStore();
  const items = Array.from(wishlist);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Wishlist</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Products you saved for later.</p>
      </div>
      <div className="rounded-2xl border-2 border-border bg-card p-5 shadow-sm">
        {items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-muted-foreground">No wishlist items yet.</p>
            <Link href="/shop" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Browse products</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((id) => (
              <div key={id} className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
                <p className="font-bold text-foreground">Product ID: {id.slice(0, 8)}...</p>
                <Button variant="outline" className="rounded-full border-2 font-bold" onClick={() => toggleWishlist(id)}>Remove</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
