'use client';

import { ArrowRight, BadgeCheck, Cable, Gamepad2, Headphones, RotateCcw, Smartphone, Truck, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ProductGrid, ProductImage } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, type Page, useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';
import { discountOf } from '@/lib/product';
import type { Category, Product } from '@/types/index';

const ICONS = [Headphones, Gamepad2, Cable, Smartphone];
const RANGES = [[1, 20], [21, 40], [41, 60], [61, 80], [81, 100]];

function Heading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {href && <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">See all <ArrowRight className="size-4" /></Link>}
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
  const deals = [...all].filter((p) => discountOf(p) > 0).sort((a, b) => discountOf(b) - discountOf(a));
  const heroItems = (deals.length >= 3 ? deals : all).slice(0, 3);
  const sold: Product[] = (mostSold.data ?? []).filter(Boolean);
  const inCategory = (id: string) => all.filter((p) => p.categoryId === id).length;

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-6 sm:px-6">
      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative flex min-h-[25rem] flex-col justify-center overflow-hidden rounded-3xl bg-[#0c1a15] p-7 text-white sm:p-12">
          <div aria-hidden className="absolute -top-32 -right-24 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-40 left-1/4 size-80 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative">
            <p className="inline-block rounded-full border border-white/20 px-3 py-1 text-xs font-medium">Multi-vendor electronics marketplace</p>
            <h1 className="mt-5 max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              Gear that sounds, plays and <span className="text-amber-300">lasts.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-white/75 sm:text-base">One cart, many approved sellers. Track every parcel separately and return within 7 days.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="highlight" size="lg"><Link href="/shop">Shop now <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="ghost" className="border border-white/25 text-white hover:bg-white/10"><Link href="/customer/become-seller">Sell with us</Link></Button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 lg:grid-cols-1">
          {products.isPending
            ? [1, 2, 3].map((n) => <Skeleton key={n} className="h-32 rounded-3xl" />)
            : heroItems.map((p) => (
                <Link key={p.id} href={`/products/${p.id}`} className="group flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-3 transition-shadow hover:shadow-lg lg:flex-row lg:gap-4">
                  <ProductImage src={p.imageUrl} alt="" className="aspect-square w-full rounded-2xl lg:w-28" />
                  <div className="min-w-0 text-center lg:text-left">
                    <p className="hidden text-xs text-muted-foreground lg:block">{discountOf(p) > 0 ? `Save ${discountOf(p)}%` : 'New arrival'}</p>
                    <p className="line-clamp-2 text-xs font-semibold group-hover:text-primary sm:text-sm">{p.name}</p>
                    <p className="mt-1 text-sm font-bold">{formatMoney(p.priceBdt)}</p>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      <section className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {([[Truck, 'Delivery nationwide', 'Tracked per seller'], [Wallet, 'Pay your way', 'COD, bKash, SSLCommerz'], [RotateCcw, '7-day returns', 'After delivery'], [BadgeCheck, 'Reviewed sellers', 'Approved by our admins']] as const).map(([Icon, title, text]) => (
          <div key={title} className="flex items-center gap-3 bg-card p-5">
            <Icon className="size-6 shrink-0 text-primary" />
            <div><p className="text-sm font-semibold">{title}</p><p className="text-xs text-muted-foreground">{text}</p></div>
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
                  <Link key={c.id} href={`/shop?category=${c.id}`} className="group flex flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary hover:bg-accent">
                    <Icon className="size-7 text-primary transition-transform group-hover:scale-110" />
                    <div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{inCategory(c.id)} products</p></div>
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
              const count = deals.filter((p) => discountOf(p) >= (min as number) && discountOf(p) <= (max as number)).length;
              return count > 0 ? (
                <Button key={min} asChild variant="outline" className="rounded-full"><Link href={`/shop?discount=${min}-${max}`}>{min}–{max}% off <span className="text-muted-foreground">({count})</span></Link></Button>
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
        {([['Audio', 'Hear every detail', 'Headphones, earbuds and speakers', 'bg-primary text-primary-foreground', 'headphone'], ['Gaming', 'Play without lag', 'Controllers, keyboards and headsets', 'bg-highlight text-[#231703]', 'controller']] as const).map(([tag, title, text, style, q]) => (
          <Link key={tag} href={`/shop?search=${q}`} className={`group rounded-3xl p-8 sm:p-10 ${style}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">{tag}</p>
            <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h3>
            <p className="mt-1 text-sm opacity-80">{text}</p>
            <p className="mt-6 flex items-center gap-2 text-sm font-semibold">Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></p>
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
          {all.length > 4 + shown && <div className="mt-6 text-center"><Button variant="outline" onClick={() => setShown(shown + 4)}>Show 4 more</Button></div>}
        </section>
      )}

      {Boolean(vendors.data?.length) && (
        <section>
          <Heading eyebrow="Our sellers" title="Shop from trusted vendors" href="/vendors" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {vendors.data?.slice(0, 4).map((v) => (
              <Link key={v.id} href={`/vendors/${v.id}`} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-foreground">{v.businessName.charAt(0)}</span>
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{v.businessName}</p><p className="text-xs text-muted-foreground">{v._count?.products ?? 0} products</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Have products to sell?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Apply as a vendor. Our admin team reviews every application.</p>
        </div>
        <Button asChild size="lg"><Link href="/customer/become-seller">Become a vendor <ArrowRight /></Link></Button>
      </section>
    </div>
  );
}
