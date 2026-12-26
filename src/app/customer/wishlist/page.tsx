'use client';

import { PageHeader } from '@/components/dashboard/widgets';
import { ProductGrid } from '@/components/site/product-card';
import { useWishlist } from '@/hooks/useWishlist';
import { type Page, useData } from '@/lib/api';

export default function Wishlist() {
  const wishlist = useWishlist();
  const { data, isPending } = useData<Page>('/products', { limit: 100 });
  return (
    <>
      <PageHeader title="Wishlist" description="Saved on this device." />
      <ProductGrid
        items={(data?.data ?? []).filter((p) => wishlist.has(p.id))}
        loading={isPending}
        empty="Nothing saved yet. Tap the heart on a product."
        className="lg:grid-cols-3"
      />
    </>
  );
}
