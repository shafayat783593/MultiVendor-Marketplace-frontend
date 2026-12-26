'use client';

import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CookingPot,
  Dumbbell,
  Footprints,
  Gamepad2,
  Headphones,
  RotateCcw,
  Shirt,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { HomeHero } from '@/components/hero/home-hero';
import ShinyText from '@/components/react-bits/ShinyText';
import { ProductGrid } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, type Page, useData } from '@/lib/api';
import { discountOf } from '@/lib/product';
import type { Category, Product } from '@/types/index';

const ICONS = [Footprints, Shirt, CookingPot, Sparkles, BookOpen, Dumbbell, Headphones, Gamepad2];
const RANGES = [
  [1, 20],
  [21, 40],
  [41, 60],
  [61, 80],
  [81, 100],
];

function Heading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          See all <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const [shown, setShown] = useState(8);
  const products = useData<Page>('/products', { limit: 100 });
  const categories = useData<Page>('/categories', { isActive: 'true' });
  const mostSold = useData<Any[]>('/storefront/most-sold');
  const vendors = useData<Any[]>('/storefront/vendors');

  const all: Product[] = products.data?.data ?? [];
  const deals = [...all]
    .filter((p) => discountOf(p) > 0)
    .sort((a, b) => discountOf(b) - discountOf(a));
  const sold: Product[] = (mostSold.data ?? []).filter(Boolean);
  const inCategory = (id: string) => all.filter((p) => p.categoryId === id).length;

  return (
    <>
      <HomeHero />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6">
        <section className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              [Truck, 'Delivery nationwide', 'Tracked per seller'],
              [Wallet, 'Pay your way', 'COD, bKash, SSLCommerz'],
              [RotateCcw, '7-day returns', 'After delivery'],
              [BadgeCheck, 'Reviewed sellers', 'Approved by our admins'],
            ] as const
          ).map(([Icon, title, text]) => (
            <div key={title} className="flex items-center gap-3 bg-card p-5">
              <Icon className="size-6 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </section>

        <section>
          <Heading eyebrow="Browse" title="Shop by department" href="/shop" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.isPending
              ? [1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-28 rounded-2xl" />)
              : (categories.data?.data as Category[] | undefined)?.map((c, i) => {
                  const Icon = ICONS[i % ICONS.length] as typeof Headphones;
                  return (
                    <Link
                      key={c.id}
                      href={`/shop?category=${c.id}`}
                      className="group flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary hover:bg-accent"
                    >
                      <Icon className="size-7 text-primary transition-transform group-hover:scale-110" />
                      <div>
                        <p className="font-semibold">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{inCategory(c.id)} products</p>
                      </div>
                    </Link>
                  );
                })}
          </div>
        </section>

        {deals.length > 0 && (
          <section className="rounded-3xl bg-accent p-6 sm:p-10">
            <Heading eyebrow="Daily deals" title="Pick your discount" href="/shop?discount=1-100" />
            <div className="mb-7 flex flex-wrap gap-2">
              {RANGES.map(([min, max]) => {
                const count = deals.filter(
                  (p) => discountOf(p) >= (min as number) && discountOf(p) <= (max as number),
                ).length;
                return count > 0 ? (
                  <Button key={min} asChild variant="outline" className="rounded-full">
                    <Link href={`/shop?discount=${min}-${max}`}>
                      {min}–{max}% off <span className="text-muted-foreground">({count})</span>
                    </Link>
                  </Button>
                ) : null;
              })}
            </div>
            <ProductGrid items={deals.slice(0, 4)} />
          </section>
        )}

        {(products.isPending || all.length > 0) && (
          <section>
            <Heading eyebrow="Fresh in stock" title="New arrivals" href="/shop" />
            <ProductGrid items={all.slice(0, 4)} loading={products.isPending} />
          </section>
        )}

        <section className="grid gap-4 md:grid-cols-2">
          {(
            [
              [
                'Sneakers',
                'Step out in style',
                'Running, training and trail shoes',
                'bg-primary text-primary-foreground',
                'shoe',
              ],
              [
                'Fashion',
                'Made for every day',
                'Panjabi, saree and bags',
                'bg-highlight text-[#231703]',
                'cotton',
              ],
            ] as const
          ).map(([tag, title, text, style, q]) => (
            <Link
              key={tag}
              href={`/shop?search=${q}`}
              className={`group rounded-3xl p-8 sm:p-10 ${style}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">{tag}</p>
              <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h3>
              <p className="mt-1 text-sm opacity-80">{text}</p>
              <p className="mt-6 flex items-center gap-2 text-sm font-semibold">
                Explore{' '}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </p>
            </Link>
          ))}
        </section>

        {sold.length > 0 && (
          <section>
            <Heading eyebrow="Customer favourites" title="Most sold" />
            <ProductGrid items={sold.slice(0, 8)} />
          </section>
        )}

        {all.length > 4 && (
          <section>
            <Heading eyebrow="Featured" title="The front shelf" href="/shop" />
            <ProductGrid items={all.slice(4, 4 + shown)} />
            {all.length > 4 + shown && (
              <div className="mt-6 text-center">
                <Button variant="outline" onClick={() => setShown(shown + 4)}>
                  Show 4 more
                </Button>
              </div>
            )}
          </section>
        )}

        {Boolean(vendors.data?.length) && (
          <section>
            <Heading eyebrow="Our sellers" title="Shop from trusted vendors" href="/vendors" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {vendors.data?.slice(0, 4).map((v) => (
                <Link
                  key={v.id}
                  href={`/vendors/${v.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-foreground">
                    {v.businessName.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{v.businessName}</p>
                    <p className="text-xs text-muted-foreground">
                      {v._count?.products ?? 0} products
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {/* ShinyText (React Bits): a light sweeps across the words */}
              <ShinyText
                text="Have products to sell?"
                color="var(--foreground)"
                shineColor="var(--highlight)"
                speed={3}
                delay={1}
              />
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Apply as a vendor. Our admin team reviews every application.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/customer/become-seller">
              Become a vendor <ArrowRight />
            </Link>
          </Button>
        </section>
      </div>
    </>
  );
}
