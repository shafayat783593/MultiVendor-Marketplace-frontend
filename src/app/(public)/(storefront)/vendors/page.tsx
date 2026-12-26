'use client';

import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { PageHero } from '@/components/site/page-hero';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, useData } from '@/lib/api';

export default function VendorsPage() {
  const { data, isPending } = useData<Any[]>('/storefront/vendors');
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="Marketplace" title="Our vendors">
        Every seller here has been reviewed and approved.
      </PageHero>
      {data?.length === 0 && <p className="text-muted-foreground">No vendors to show yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isPending &&
          [1, 2, 3, 4, 5, 6].map((n) => <Skeleton key={n} className="h-40 rounded-2xl" />)}
        {data?.map((v) => (
          <Link
            key={v.id}
            href={`/vendors/${v.id}`}
            className="group flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            {/* cover picture, or a colour band when there is none */}
            <div className="-mx-5 -mt-5 h-24 bg-gradient-to-r from-primary to-emerald-500">
              {v.bannerUrl && <img src={v.bannerUrl} alt="" className="size-full object-cover" />}
            </div>
            <div className="flex items-center gap-3">
              {v.logoUrl ? (
                <img src={v.logoUrl} alt="" className="size-12 rounded-full object-cover" />
              ) : (
                <span className="grid size-12 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {v.businessName.charAt(0)}
                </span>
              )}
              <div>
                <p className="font-semibold">{v.businessName}</p>
                {v.district && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" />
                    {v.district}
                  </p>
                )}
              </div>
            </div>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {v.description ?? 'Independent seller on ZappMart.'}
            </p>
            <p className="mt-auto flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{v._count?.products ?? 0} products</span>
              <span className="flex items-center gap-1 font-medium text-primary">
                Visit{' '}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
