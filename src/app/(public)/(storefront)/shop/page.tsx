'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { PageHero } from '@/components/site/page-hero';
import { ProductGrid } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { formValues, type Page, useData } from '@/lib/api';
import { discountOf } from '@/lib/product';
import { cn } from '@/lib/utils';
import type { Category, Product } from '@/types/index';
import Loading from '@/app/loading';

function Shop() {
  const router = useRouter();
  const params = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const discount = params.get('discount') ?? '';

  const products = useData<Page>('/products', {
    limit: 100,
    search: search || undefined,
    categoryId: category || undefined,
  });
  const categories = useData<Page>('/categories', { isActive: 'true' });

  const [from, to] = discount.split('-').map(Number);
  const items: Product[] = ((products.data?.data ?? []) as Product[])
    .filter(
      (p) =>
        (!min || Number(p.priceBdt) >= Number(min)) && (!max || Number(p.priceBdt) <= Number(max)),
    )
    .filter(
      (p) => !discount || (discountOf(p) >= (from as number) && discountOf(p) <= (to as number)),
    );
  if (sort === 'price_asc') items.sort((a, b) => Number(a.priceBdt) - Number(b.priceBdt));
  if (sort === 'price_desc') items.sort((a, b) => Number(b.priceBdt) - Number(a.priceBdt));
  if (sort === 'rating') items.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k);
    router.push(`/shop?${next}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="Catalog" title={search ? `Results for “${search}”` : 'All products'}>
        Filter by department, price and discount.
      </PageHero>
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <Button
          variant="outline"
          className="lg:hidden"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal />
          Filters
        </Button>
        <aside
          className={cn(
            'space-y-6 rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-40 lg:block',
            !filtersOpen && 'hidden',
          )}
        >
          <div>
            <h2 className="mb-2 text-sm font-semibold">Department</h2>
            <div className="grid gap-1">
              {[
                { id: '', name: 'All departments' },
                ...((categories.data?.data ?? []) as Category[]),
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => update({ category: c.id })}
                  className={cn(
                    'rounded-lg px-3 py-2 text-left text-sm',
                    category === c.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <form
            key={`${min}-${max}`}
            onSubmit={(e) => {
              e.preventDefault();
              const v = formValues(e.currentTarget);
              update({ min: v.min ?? '', max: v.max ?? '' });
            }}
          >
            <h2 className="mb-2 text-sm font-semibold">Price (৳)</h2>
            <div className="flex gap-2">
              <Input
                name="min"
                type="number"
                min={0}
                defaultValue={min}
                placeholder="Min"
                aria-label="Minimum price"
              />
              <Input
                name="max"
                type="number"
                min={0}
                defaultValue={max}
                placeholder="Max"
                aria-label="Maximum price"
              />
            </div>
            <Button type="submit" variant="secondary" className="mt-2 w-full">
              Apply
            </Button>
          </form>
        </aside>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {products.isPending ? 'Loading products' : `${items.length} products`}
              {discount && ` · ${discount}% off`}
            </p>
            <div className="flex gap-2">
              {params.size > 0 && (
                <Button asChild variant="ghost" size="sm">
                  <Link href="/shop">
                    <X />
                    Clear
                  </Link>
                </Button>
              )}
              <NativeSelect
                aria-label="Sort products"
                className="w-48"
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="">Newest first</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </NativeSelect>
            </div>
          </div>
          <ProductGrid
            items={items}
            loading={products.isPending}
            empty={
              products.isError
                ? 'Could not load products. Please try again.'
                : 'No products match these filters.'
            }
            className="lg:grid-cols-3 xl:grid-cols-4"
          />
        </section>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Shop />
    </Suspense>
  );
}
