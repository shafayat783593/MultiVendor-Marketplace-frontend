import Link from 'next/link';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { getCategories, getProducts } from '@/api/catalog.api';
import type { Product } from '@/api/types/catalog';
import { ProductCard } from '@/components/modules/storefront/ProductCard';

function normalizeProduct(raw: unknown): Product {
  const p = raw as Record<string, unknown>;
  const price = typeof p.priceBdt === 'string' ? parseFloat(p.priceBdt) : Number(p.priceBdt) || 0;
  const inventory = p.inventory as { physicalQuantity?: number; reservedQuantity?: number } | undefined;
  const seller = p.seller as { id?: string; businessName?: string; status?: string } | undefined;
  const category = p.category as { id?: string; name?: string; slug?: string } | undefined;
  return {
    id: String(p.id ?? ''),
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
    availableStock: Math.max(0, Number(inventory?.physicalQuantity ?? p.availableStock ?? 0) - Number(inventory?.reservedQuantity ?? 0)),
    seller: seller ? { id: String(seller.id ?? ''), businessName: String(seller.businessName ?? 'Verified Seller'), status: String(seller.status ?? 'APPROVED') } : null,
    category: category ? { id: String(category.id ?? p.categoryId ?? ''), name: String(category.name ?? 'Category'), slug: String(category.slug ?? ''), parentId: null, isActive: true, createdAt: '', updatedAt: '' } : null,
  };
}

function buildHref(current: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  const merged = { ...current, ...patch };
  for (const [k, v] of Object.entries(merged)) {
    if (v) params.set(k, v);
  }
  const qs = params.toString();
  return `/shop${qs ? `?${qs}` : ''}`;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === 'string' ? sp.search : undefined;
  const category = typeof sp.category === 'string' ? sp.category : undefined;
  const sort = typeof sp.sort === 'string' ? sp.sort : undefined;
  const min = typeof sp.min === 'string' ? sp.min : undefined;
  const max = typeof sp.max === 'string' ? sp.max : undefined;

  const [rawProducts, rawCategories] = await Promise.all([
    getProducts({ limit: 40, search, categoryId: category }).catch(() => []),
    getCategories({ limit: 50 }).catch(() => []),
  ]);

  let products = (Array.isArray(rawProducts) ? rawProducts : []).map(normalizeProduct);
  const categories = Array.isArray(rawCategories) ? rawCategories : [];

  // Client-side fallback filtering/sorting (in case API ignores params)
  if (search) {
    const q = search.toLowerCase();
    products = products.filter((p) => [p.name, p.description, p.sku, p.category?.name].some((v) => String(v || '').toLowerCase().includes(q)));
  }
  if (category) {
    products = products.filter((p) => p.categoryId === category || p.category?.slug === category);
  }
  const minN = min ? Number(min) : undefined;
  const maxN = max ? Number(max) : undefined;
  if (minN !== undefined && !Number.isNaN(minN)) products = products.filter((p) => p.priceBdt >= minN);
  if (maxN !== undefined && !Number.isNaN(maxN)) products = products.filter((p) => p.priceBdt <= maxN);
  if (sort === 'price_asc') products = [...products].sort((a, b) => a.priceBdt - b.priceBdt);
  if (sort === 'price_desc') products = [...products].sort((a, b) => b.priceBdt - a.priceBdt);
  if (sort === 'name') products = [...products].sort((a, b) => a.name.localeCompare(b.name));

  const current = { search, category, sort, min, max };
  const activeCategoryName = categories.find((c: any) => c.id === category || c.slug === category)?.name;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-3xl border-2 border-border bg-gradient-to-r from-[#1f237a] via-primary to-[#6a6fe0] p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/80">Stream Electronics</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Shop</h1>
        <p className="mt-3 max-w-2xl text-sm font-medium text-white/85 sm:text-base">
          Find genuine electronics from verified vendors. Search, filter and sort products loaded from the API.
        </p>
        <form action="/shop" className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" />
            <input
              name="search"
              defaultValue={search ?? ''}
              placeholder="Search products..."
              className="h-12 w-full rounded-full border-2 border-white/20 bg-white/10 pl-11 pr-4 text-sm font-semibold text-white placeholder:text-white/60 outline-none backdrop-blur-sm focus:border-white/50"
            />
            {category ? <input type="hidden" name="category" value={category} /> : null}
            {sort ? <input type="hidden" name="sort" value={sort} /> : null}
            {min ? <input type="hidden" name="min" value={min} /> : null}
            {max ? <input type="hidden" name="max" value={max} /> : null}
          </div>
          <button type="submit" className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-sm font-extrabold text-primary shadow-sm hover:bg-white/95">
            Search
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-5">
          <div className="rounded-2xl border-2 border-border bg-card p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <h2 className="text-base font-extrabold text-foreground">Filters</h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Category</p>
                <div className="flex flex-col gap-1.5">
                  <Link href={buildHref(current, { category: undefined })} className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${!category ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
                    All Categories
                  </Link>
                  {categories.map((cat: any) => {
                    const active = category === cat.id || category === cat.slug;
                    return (
                      <Link key={cat.id} href={buildHref(current, { category: cat.id })} className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Price Range (BDT)</p>
                <form action="/shop" className="space-y-3">
                  {search ? <input type="hidden" name="search" value={search} /> : null}
                  {category ? <input type="hidden" name="category" value={category} /> : null}
                  {sort ? <input type="hidden" name="sort" value={sort} /> : null}
                  <div className="grid grid-cols-2 gap-2">
                    <input name="min" defaultValue={min ?? ''} placeholder="Min" className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary" />
                    <input name="max" defaultValue={max ?? ''} placeholder="Max" className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary" />
                  </div>
                  <button type="submit" className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground">Apply</button>
                </form>
              </div>

              <div className="border-t border-border pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Sort By</p>
                <div className="flex flex-col gap-1.5">
                  {[
                    { label: 'Default', value: undefined },
                    { label: 'Price: Low to High', value: 'price_asc' },
                    { label: 'Price: High to Low', value: 'price_desc' },
                    { label: 'Name', value: 'name' },
                  ].map((opt) => {
                    const active = sort === opt.value || (!sort && !opt.value);
                    return (
                      <Link key={opt.label} href={buildHref(current, { sort: opt.value })} className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${active ? 'bg-primary/10 text-primary ring-1 ring-primary/20' : 'text-foreground hover:bg-muted'}`}>
                        {opt.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-5 flex flex-col gap-3 border-b-2 border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground">Products</h2>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Showing <span className="font-bold text-foreground">{products.length}</span> products
                {activeCategoryName ? <> in <span className="font-bold text-foreground">{activeCategoryName}</span></> : null}
                {search ? <> for "<span className="font-bold text-foreground">{search}</span>"</> : null}
              </p>
            </div>
            {(search || category || sort || min || max) ? (
              <Link href="/shop" className="inline-flex items-center gap-2 self-start rounded-full border-2 border-border px-4 py-2 text-sm font-bold text-foreground hover:border-primary hover:text-primary">
                <X className="h-4 w-4" /> Clear filters
              </Link>
            ) : null}
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border-2 border-border bg-card p-10 text-center shadow-sm">
              <p className="text-lg font-extrabold text-foreground">No products found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try changing filters or make sure the backend is running and seeded.</p>
              <Link href="/shop" className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Clear filters</Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
