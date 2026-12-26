'use client';

import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ProductImage } from '@/components/site/product-card';
import { useAddToCart, useBuyNow } from '@/components/site/use-add-to-cart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlist } from '@/hooks/useWishlist';
import { useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';
import { discountOf, stockOf } from '@/lib/product';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/index';
import { Reviews } from './reviews';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data: p, isPending } = useData<Product>(`/products/${id}`);
  const [quantity, setQuantity] = useState(1);
  const cart = useAddToCart();
  const buyNow = useBuyNow();
  const wishlist = useWishlist();

  if (isPending) {
    return (
      <div
        className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2"
        role="status"
        aria-label="Loading product"
      >
        <Skeleton className="aspect-square rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-28" />
          <Skeleton className="h-12 w-2/3" />
        </div>
      </div>
    );
  }
  if (!p) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Product not available</h1>
        <Button asChild>
          <Link href="/shop">Back to shop</Link>
        </Button>
      </div>
    );
  }

  const stock = stockOf(p);
  const off = discountOf(p);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/">Home</Link>
        <ChevronRight className="size-3.5" />
        <Link href="/shop">Shop</Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-foreground">{p.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductImage
          src={p.imageUrl}
          alt={p.name}
          className="aspect-square self-start rounded-3xl border border-border"
        />
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {p.category && (
              <Link href={`/shop?category=${p.categoryId}`}>
                <Badge tone="brand">{p.category.name}</Badge>
              </Link>
            )}
            <Badge tone={stock ? 'success' : 'danger'}>
              {stock ? `${stock} in stock` : 'Out of stock'}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{p.name}</h1>
          {Boolean(p.reviewCount) && (
            <p className="flex items-center gap-1.5 text-sm">
              <Star className="size-4 fill-highlight text-highlight" />
              <b>{p.rating?.toFixed(1)}</b>
              <span className="text-muted-foreground">({p.reviewCount} reviews)</span>
            </p>
          )}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold">{formatMoney(p.priceBdt)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {formatMoney(p.compareAtPriceBdt)}
                </span>
                <Badge className="bg-highlight text-[#231703]">-{off}%</Badge>
              </>
            )}
          </div>
          <p className="leading-relaxed text-muted-foreground">{p.description}</p>
          {Boolean(p.features?.length) && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {p.features?.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm"
                >
                  <Check className="size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">SKU: {p.sku}</p>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center rounded-lg border border-input bg-card">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
              >
                <Minus />
              </Button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Increase quantity"
                disabled={quantity >= stock}
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus />
              </Button>
            </div>
            <Button
              size="lg"
              className="h-10 flex-1"
              disabled={!stock || cart.isPending}
              onClick={() => cart.add(p.id, quantity)}
            >
              <ShoppingBag />
              {stock ? 'Add to cart' : 'Out of stock'}
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Save to wishlist"
              aria-pressed={wishlist.has(p.id)}
              onClick={() => wishlist.toggle(p.id)}
            >
              <Heart className={cn(wishlist.has(p.id) && 'fill-destructive text-destructive')} />
            </Button>
          </div>
          <Button
            variant="highlight"
            size="lg"
            className="w-full"
            disabled={!stock}
            onClick={() => buyNow(p.id, quantity)}
          >
            Buy now
          </Button>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card text-sm">
            {p.seller && (
              <Link
                href={`/vendors/${p.seller.id}`}
                className="flex items-center gap-3 p-4 hover:bg-muted"
              >
                <Store className="size-5 text-primary" />
                Sold by <b>{p.seller.businessName}</b>
                <ChevronRight className="ml-auto size-4" />
              </Link>
            )}
            <p className="flex items-center gap-3 p-4">
              <Truck className="size-5 text-primary" />
              Delivery across Bangladesh
            </p>
            <p className="flex items-center gap-3 p-4">
              <RotateCcw className="size-5 text-primary" />
              Return within 7 days of delivery
            </p>
          </div>
        </div>
      </div>
      <Reviews productId={p.id} />
    </div>
  );
}
