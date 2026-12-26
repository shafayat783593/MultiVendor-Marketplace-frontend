'use client';

import { CalendarDays, MapPin, Package, Search, Store } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import CountUp from '@/components/react-bits/CountUp';
import ShinyText from '@/components/react-bits/ShinyText';
import SpotlightCard from '@/components/react-bits/SpotlightCard';
import { ProductGrid } from '@/components/site/product-card';
import { Input, NativeSelect } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, useData } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/index';

/** Cover image, logo and name at the top of the store */
function StoreHeader({ store }: { store: Any }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="relative h-44 sm:h-64">
        {store.bannerUrl ? (
          // biome-ignore lint/performance/noImgElement: seller upload
          <img src={store.bannerUrl} alt="" className="size-full object-cover" />
        ) : (
          // default cover when the vendor has not uploaded one
          <div className="size-full bg-[#0c1a15]">
            <div className="absolute -top-20 right-10 size-72 rounded-full bg-emerald-500/40 blur-3xl" />
            <div className="absolute -bottom-24 left-1/4 size-64 rounded-full bg-amber-400/30 blur-3xl" />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:p-7">
        <div className="relative -mt-16 grid size-28 shrink-0 place-items-center overflow-hidden rounded-3xl border-4 border-card bg-primary text-4xl font-bold text-primary-foreground shadow-lg">
          {store.logoUrl ? (
            // biome-ignore lint/performance/noImgElement: seller upload
            <img src={store.logoUrl} alt="" className="size-full object-cover" />
          ) : (
            store.businessName.charAt(0)
          )}
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            <ShinyText
              text={store.businessName}
              color="var(--foreground)"
              shineColor="var(--primary)"
              speed={3}
              delay={2}
            />
          </h1>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {store.district && (
              <span className="flex items-center gap-1">
                <MapPin className="size-4" />
                {store.district}
              </span>
            )}
            <span className="flex items-center gap-1">
              <CalendarDays className="size-4" />
              Joined {new Date(store.createdAt).getFullYear()}
            </span>
          </p>
          {store.description && (
            <p className="max-w-2xl text-sm text-muted-foreground">{store.description}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function VendorStorePage() {
  const { id } = useParams<{ id: string }>();
  const { data: store, isPending, isError } = useData<Any>(`/storefront/vendors/${id}`);
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('');

  if (isError) return <p className="p-20 text-center text-muted-foreground">Vendor not found.</p>;
  if (isPending) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        <Skeleton className="h-80 rounded-3xl" />
        <ProductGrid items={[]} loading />
      </div>
    );
  }

  const products: Product[] = store.products;
  // unique categories that this store sells
  const categories = [
    ...new Map(products.map((p) => [p.category?.id, p.category?.name])).entries(),
  ];

  const visible = products
    .filter((p) => !category || p.category?.id === category)
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  if (sort === 'low') visible.sort((a, b) => Number(a.priceBdt) - Number(b.priceBdt));
  if (sort === 'high') visible.sort((a, b) => Number(b.priceBdt) - Number(a.priceBdt));

  const stats = [
    { label: 'Products', value: products.length, icon: Package },
    { label: 'Departments', value: categories.length, icon: Store },
    { label: 'Years in business', value: store.yearsInBusiness ?? 0, icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <StoreHeader store={store} />

      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <SpotlightCard
            key={label}
            theme="light"
            spotlightColor="var(--primary)"
            className="rounded-2xl p-4"
            style={
              {
                '--spotlight-card-surface': 'var(--card)',
                '--spotlight-card-border': 'var(--border)',
              } as React.CSSProperties
            }
          >
            <Icon className="size-5 text-primary" />
            <p className="mt-2 text-2xl font-bold">
              <CountUp to={value} duration={1.4} />
            </p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </SpotlightCard>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[['', 'All'], ...categories].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setCategory(value ?? '')}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm',
              category === value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border hover:bg-muted',
            )}
          >
            {label}
          </button>
        ))}
        <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this store"
              aria-label="Search this store"
              className="pl-9"
            />
          </div>
          <NativeSelect
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort"
            className="w-40"
          >
            <option value="">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </NativeSelect>
        </div>
      </div>

      <ProductGrid items={visible} empty="No products match." />
    </div>
  );
}
