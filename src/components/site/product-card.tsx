'use client';

import { Heart, ImageOff, ShoppingBag, Star } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlist } from '@/hooks/useWishlist';
import { formatMoney } from '@/lib/formatMoney';
import { discountOf, stockOf } from '@/lib/product';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/index';
import SpotlightCard from '@/components/react-bits/SpotlightCard';
import { useAddToCart, useBuyNow } from './use-add-to-cart';

export function ProductImage({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  return (
    <div className={cn('grid place-items-center overflow-hidden bg-muted', className)}>
      {src ? (
        // biome-ignore lint/performance/noImgElement: seller uploads and local SVGs
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
      ) : (
        <ImageOff className="size-8 text-muted-foreground/50" aria-label="No image" />
      )}
    </div>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const wishlist = useWishlist();
  const cart = useAddToCart();
  const buyNow = useBuyNow();
  const off = discountOf(p);
  // some list endpoints do not send inventory; only say "out of stock" when we know
  const soldOut = p.inventory ? stockOf(p) === 0 : false;

  return (
    // SpotlightCard (React Bits) adds a soft light that follows the mouse
    <SpotlightCard
      theme="light"
      spotlightColor="var(--primary)"
      intensity={0.35}
      className="group flex flex-col rounded-2xl transition-transform hover:-translate-y-1"
      style={
        {
          '--spotlight-card-surface': 'var(--card)',
          '--spotlight-card-border': 'var(--border)',
        } as React.CSSProperties
      }
    >
      <Link href={`/products/${p.id}`} className="relative block">
        <ProductImage
          src={p.imageUrl}
          alt={p.name}
          className="aspect-square [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105"
        />
        <span className="absolute top-3 left-3 flex gap-1.5">
          {off > 0 && <Badge className="bg-highlight text-[#231703]">-{off}%</Badge>}
          {soldOut && (
            <Badge tone="danger" className="bg-card">
              Out of stock
            </Badge>
          )}
        </span>
      </Link>
      <Button
        variant="secondary"
        size="icon"
        className="absolute top-3 right-3 size-9 rounded-full bg-card/90"
        aria-pressed={wishlist.has(p.id)}
        aria-label="Save to wishlist"
        onClick={() => wishlist.toggle(p.id)}
      >
        <Heart className={cn(wishlist.has(p.id) && 'fill-destructive text-destructive')} />
      </Button>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
        <p className="truncate text-xs text-muted-foreground">
          {p.category?.name ?? p.seller?.businessName ?? 'Product'}
        </p>
        <Link
          href={`/products/${p.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary"
        >
          {p.name}
        </Link>
        {Boolean(p.reviewCount) && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3.5 fill-highlight text-highlight" />
            {p.rating?.toFixed(1)} ({p.reviewCount})
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {off > 0 && (
              <p className="text-xs text-muted-foreground line-through">
                {formatMoney(p.compareAtPriceBdt)}
              </p>
            )}
            <p className="text-base font-bold sm:text-lg">{formatMoney(p.priceBdt)}</p>
          </div>
          <Button
            size="icon"
            className="size-9 rounded-full"
            aria-label={`Add ${p.name} to cart`}
            disabled={soldOut || cart.isPending}
            onClick={() => cart.add(p.id)}
          >
            <ShoppingBag />
          </Button>
        </div>
        <Button
          size="sm"
          variant="highlight"
          className="relative z-[2] mt-2 w-full"
          disabled={soldOut}
          onClick={() => buyNow(p.id)}
        >
          Buy now
        </Button>
      </div>
    </SpotlightCard>
  );
}

const grid = 'grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4';

export function ProductGrid({
  items,
  loading,
  empty = 'No products found.',
  className,
}: {
  items: Product[];
  loading?: boolean;
  empty?: string;
  className?: string;
}) {
  if (loading) {
    return (
      <div className={cn(grid, className)} role="status" aria-label="Loading products">
        {Array.from({ length: 8 }, (_, n) => (
          <div key={n} className="overflow-hidden rounded-2xl border border-border bg-card">
            <Skeleton className="aspect-square rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-6 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (!items.length)
    return (
      <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        {empty}
      </p>
    );
  return (
    <div className={cn(grid, className)}>
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
