import Link from 'next/link';
import { ProductImage } from './ProductImage';

// biome-ignore lint/suspicious/noExplicitAny: API response
export function ProductGrid({ items }: { items: any[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => (
        <Link
          key={p.id}
          href={`/products/${p.id}`}
          className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary hover:shadow-lg"
        >
          <ProductImage
            src={p.imageUrl}
            alt={p.name}
            className="aspect-square bg-muted transition group-hover:scale-105"
          />
          <div className="relative bg-card p-3">
            <p className="line-clamp-2 text-sm font-semibold">{p.name}</p>
            <p className="mt-2 font-bold text-primary">BDT {p.priceBdt}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
