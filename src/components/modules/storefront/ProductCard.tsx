'use client';

import { RefreshCw as CompareIcon, Eye, Heart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { addToCart as addToServerCart } from '@/api/cart.api';
import type { Product } from '@/api/types/catalog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Link } from '@/components/ui/link';
import { useMarketStore } from '@/hooks/useMarketStore';
import { getApiErrorMessage } from '@/lib/apiClient';
import { formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';
import { ProductImage } from './ProductImage';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, toggleCompare, isInCompare } = useMarketStore();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(isInWishlist(product.id));
  const [isCompared, setIsCompared] = useState(isInCompare(product.id));

  const inStock = product.availableStock > 0;
  const oldPrice = product.priceBdt * 1.25; // mock strikethrough reference price

  const handleAddToCart = () => {
    if (!inStock) return;
    addToCart(product.id, 1);
    addToServerCart(product.id, 1).catch((e) => toast.error(getApiErrorMessage(e)));
    toast.success(`${product.name} added to cart`, {
      description: `${formatMoney(product.priceBdt)}`,
    });
  };

  const handleWishlist = () => {
    const next = toggleWishlist(product.id);
    setIsWishlisted(next);
    toast(next ? 'Added to wishlist' : 'Removed from wishlist', {
      description: product.name,
    });
  };

  const handleCompare = () => {
    const next = toggleCompare(product.id);
    setIsCompared(next);
    toast(next ? 'Added to compare' : 'Removed from compare', {
      description: product.name,
    });
  };

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-2xl border-2 border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg',
        className
      )}
    >
      {!inStock && (
        <span className="absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-[11px] font-bold text-destructive">
          Out of Stock
        </span>
      )}
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[14px] border-b border-border bg-muted/60">
        <Link
          href={`/products/${product.id}`}
          className="absolute inset-0 z-10"
          aria-label={`View ${product.name}`}
        ></Link>
        <ProductImage
          src={(product as { imageUrl?: string }).imageUrl}
          alt={product.name}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute right-2 top-2 z-20 flex gap-1.5">
          <Button
            variant="secondary"
            size="icon"
            onClick={handleWishlist}
            aria-label="Wishlist"
            className="h-9 w-9 rounded-full border border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background"
          >
            <Heart
              className={cn(
                'h-4 w-4',
                isWishlisted ? 'fill-destructive text-destructive' : 'text-foreground/70'
              )}
            />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={handleCompare}
            aria-label="Compare"
            className="h-9 w-9 rounded-full border border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background"
          >
            <CompareIcon
              className={cn('h-4 w-4', isCompared ? 'text-primary' : 'text-foreground/70')}
            />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setQuickViewOpen(true)}
            aria-label="Quick view"
            className="h-9 w-9 rounded-full border border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background"
          >
            <Eye className="h-4 w-4 text-foreground/70" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <Link
            href={`/category/${product.category?.slug ?? product.categoryId}`}
            className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
          >
            {product.category?.name ?? 'Category'}
          </Link>
        </div>
        <Link
          href={`/products/${product.id}`}
          className="mt-2 line-clamp-1 text-[15px] font-extrabold tracking-tight text-foreground hover:text-primary transition-colors"
        >
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-center gap-1.5">
          <RatingStars rating={4.5} size="sm" />
          <span className="text-xs font-medium text-muted-foreground">
            ({product.availableStock} reviews)
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Price
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold tracking-tight text-foreground">
                {formatMoney(product.priceBdt)}
              </span>
              {oldPrice > product.priceBdt && (
                <span className="text-sm font-medium text-muted-foreground line-through">
                  {formatMoney(oldPrice)}
                </span>
              )}
            </div>
          </div>
          <Button
            onClick={handleAddToCart}
            disabled={!inStock}
            className="h-10 rounded-full px-5 text-sm font-bold shadow-sm"
            aria-label={`Add ${product.name} to cart`}
          >
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </div>

      <Dialog open={quickViewOpen} onOpenChange={setQuickViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{product.name}</DialogTitle>
            <DialogDescription>{product.description}</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                {formatMoney(product.priceBdt)}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(oldPrice)}
              </span>
              <span className="ml-auto text-xs font-medium">
                {inStock ? `In Stock (${product.availableStock})` : 'Out of Stock'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Sold by: {product.seller?.businessName ?? 'Verified Seller'}
              </span>
            </div>
            <Button
              onClick={() => {
                setQuickViewOpen(false);
                handleAddToCart();
              }}
              disabled={!inStock}
              className="w-full"
            >
              {inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
