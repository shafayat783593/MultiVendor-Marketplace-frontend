import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Package, ShieldCheck, Truck, Store } from 'lucide-react';
import { getProduct } from '@/api/catalog.api';
import type { Product } from '@/api/types/catalog';
import { formatMoney } from '@/lib/formatMoney';
import { ProductImage } from '@/components/modules/storefront/ProductImage';
import { RatingStars } from '@/components/modules/storefront/RatingStars';
import { AddToCartButton } from './add-to-cart-button';

/** Normalize an API product (Decimal price string, nested inventory) for display. */
function normalize(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (!p.id) return null;

  const price =
    typeof p.priceBdt === 'string' ? parseFloat(p.priceBdt) : Number(p.priceBdt) || 0;
  const inventory = p.inventory as
    | { physicalQuantity?: number; reservedQuantity?: number }
    | undefined;
  const seller = p.seller as
    | { id?: string; businessName?: string; status?: string }
    | undefined;
  const category = p.category as { name?: string; slug?: string } | undefined;

  const physical = Number(inventory?.physicalQuantity ?? p.availableStock ?? 0);
  const reserved = Number(inventory?.reservedQuantity ?? 0);

  return {
    id: String(p.id),
    sellerId: String(p.sellerId ?? ''),
    categoryId: String(p.categoryId ?? ''),
    supplierId: p.supplierId ? String(p.supplierId) : null,
    name: String(p.name ?? 'Product'),
    slug: String(p.slug ?? ''),
    description: String(p.description ?? ''),
    sku: String(p.sku ?? ''),
    priceBdt: price,
    status: String(p.status ?? 'ACTIVE'),
    createdAt: String(p.createdAt ?? ''),
    updatedAt: String(p.updatedAt ?? ''),
    availableStock: Math.max(0, physical - reserved),
    seller: seller
      ? {
          id: String(seller.id ?? ''),
          businessName: String(seller.businessName ?? 'Verified Seller'),
          status: String(seller.status ?? 'APPROVED'),
        }
      : null,
    category: category
      ? {
          id: String(p.categoryId ?? ''),
          name: String(category.name ?? 'Category'),
          slug: String(category.slug ?? ''),
          parentId: null,
          isActive: true,
          createdAt: '',
          updatedAt: '',
        }
      : null,
    inventory: inventory
      ? {
          physicalQuantity: inventory.physicalQuantity ?? 0,
          reservedQuantity: inventory.reservedQuantity ?? 0,
        }
      : null,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const raw = await getProduct(id).catch(() => null);
  const product = normalize(raw);

  if (!product) notFound();

  const inStock = product.availableStock > 0;
  const oldPrice = product.priceBdt * 1.25;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        {product.category && (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-foreground"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5" aria-hidden />
        <span className="truncate font-medium text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="relative">
          <ProductImage
            src={(product as { imageUrl?: string }).imageUrl}
            alt={product.name}
            className="aspect-square w-full rounded-2xl border border-border"
          />
          {!inStock && (
            <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-md border border-destructive/50 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
              Out of Stock
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && (
              <Link
                href={`/category/${product.category.slug}`}
                className="inline-flex items-center rounded-md border border-border px-2 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {product.category.name}
              </Link>
            )}
            <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {product.name}
          </h1>

          <div className="flex items-center gap-3">
            <RatingStars rating={4.5} size="md" showText />
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">
              {formatMoney(product.priceBdt)}
            </span>
            {oldPrice > product.priceBdt && (
              <span className="text-lg text-muted-foreground line-through">
                {formatMoney(oldPrice)}
              </span>
            )}
          </div>

          {/* Vendor */}
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
            <Store className="size-4 text-accent" aria-hidden />
            <span className="text-sm text-muted-foreground">
              Sold by{' '}
              <span className="font-medium text-foreground">
                {product.seller?.businessName ?? 'Verified Seller'}
              </span>
            </span>
          </div>

          {/* Stock status */}
          <div className="flex items-center gap-2 text-sm">
            {inStock ? (
              <>
                <span className="inline-block size-2 rounded-full bg-green-500" aria-hidden />
                <span className="font-medium text-green-600">
                  In stock — {product.availableStock} units available
                </span>
              </>
            ) : (
              <>
                <span className="inline-block size-2 rounded-full bg-destructive" aria-hidden />
                <span className="font-medium text-destructive">Currently out of stock</span>
              </>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold text-foreground">Description</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </div>

          {/* Add to cart */}
          <div className="mt-2 flex flex-wrap gap-3">
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              priceBdt={product.priceBdt}
              availableStock={product.availableStock}
              className="min-w-56"
            />
          </div>

          {/* Trust badges */}
          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="size-4 text-accent" aria-hidden />
              Fast delivery across Bangladesh
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-accent" aria-hidden />
              100% genuine products
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Package className="size-4 text-accent" aria-hidden />
              7-day easy returns
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
