'use client';

import { ChevronRight, Clock, Tag, Zap } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '@/api/types/catalog';
import { Button } from '@/components/ui/button';
import { ProductCard } from './ProductCard';

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  icon?: React.ReactNode;
  className?: string;
}

const SECTION_ICONS: Record<string, React.ReactNode> = {
  'New Arrivals': <Zap className="h-5 w-5" />,
  'Most Sold': <Clock className="h-5 w-5" />,
  Featured: <Tag className="h-5 w-5" />,
};

export function ProductSection({
  title,
  subtitle,
  products,
  viewAllHref,
  icon,
  className,
}: ProductSectionProps) {
  const [visibleCount, setVisibleCount] = useState(products.length > 4 ? 4 : products.length);

  return (
    <section className={['py-14', className].filter(Boolean).join(' ')}>
      <div className="mb-8 flex flex-col gap-4 border-b-2 border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
              {icon ?? SECTION_ICONS[title] ?? <Tag className="h-5 w-5" />}
            </span>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1 text-sm font-medium text-muted-foreground">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="mt-4 h-1 w-24 rounded-full bg-primary" />
        </div>
        {viewAllHref && (
          <a
            href={viewAllHref}
            className="inline-flex items-center gap-1 self-start rounded-full border-2 border-border px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-primary hover:text-primary sm:self-auto"
          >
            View All <ChevronRight className="h-4 w-4" />
          </a>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, visibleCount).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length > visibleCount && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="outline"
            onClick={() => setVisibleCount(products.length)}
            className="h-11 rounded-full border-2 px-8 font-bold"
          >
            Show All {products.length} Products
          </Button>
        </div>
      )}
    </section>
  );
}
