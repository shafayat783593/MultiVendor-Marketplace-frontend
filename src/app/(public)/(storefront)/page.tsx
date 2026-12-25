'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChatWidget } from '@/components/modules/storefront/ChatWidget';
import { NewsletterSignup } from '@/components/modules/storefront/NewsletterSignup';
import { ProductGrid } from '@/components/modules/storefront/ProductGrid';
import { apiFetch } from '@/lib/apiClient';

// biome-ignore lint/suspicious/noExplicitAny: API response
type Any = any;

function Section({ title, items }: { title: string; items: Any[] }) {
  if (!items.length) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href="/shop" className="text-sm font-medium text-primary">See all</Link>
      </div>
      <ProductGrid items={items} />
    </section>
  );
}

export default function HomePage() {
  const products = useQuery({ queryKey: ['home-products'], queryFn: () => apiFetch<Any>('/api/v1/products', { query: { limit: 60 } }) });
  const categories = useQuery({ queryKey: ['home-categories'], queryFn: () => apiFetch<Any>('/api/v1/categories') });
  const mostSold = useQuery({ queryKey: ['most-sold'], queryFn: () => apiFetch<Any>('/api/v1/storefront/most-sold') });
  const all: Any[] = products.data?.data?.data ?? [];
  const inCategory = (name: string) => all.filter((p) => p.category?.name === name).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-6">
      <ChatWidget />
      <section className="grid items-center gap-6 rounded-3xl bg-primary p-8 text-primary-foreground md:grid-cols-2 md:p-12">
        <div>
          <h1 className="text-4xl font-extrabold md:text-5xl">Sound and play, in one place</h1>
          <p className="mt-3">Headphones, controllers and accessories from verified sellers.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-background px-7 py-3 font-bold text-foreground">Shop now</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {['studio-wireless-headphones', 'wireless-game-controller'].map((n) => <img key={n} src={`/seed/${n}.svg`} alt="" className="rounded-2xl" />)}
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Cash on delivery', 'Pay when it arrives'], ['Online payment', 'Through SSLCommerz'], ['Order tracking', 'Follow every seller'], ['7-day returns', 'After delivery']].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-4"><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
        ))}
      </section>
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">All departments</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.data?.data?.data?.map((c: Any) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className="grid min-h-20 place-items-center rounded-2xl bg-muted p-4 text-center font-semibold hover:bg-primary hover:text-primary-foreground">{c.name}</Link>
          ))}
        </div>
      </section>
      <Section title="New arrivals" items={all.slice(0, 8)} />
      <Section title="Audio and headphones" items={inCategory('Audio & Headphones')} />
      <Section title="Gaming" items={inCategory('Gaming')} />
      <Section title="Most sold" items={(mostSold.data?.data ?? []).filter(Boolean)} />
      <NewsletterSignup />
    </div>
  );
}
