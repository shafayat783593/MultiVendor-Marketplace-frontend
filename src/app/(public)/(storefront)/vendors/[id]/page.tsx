'use client';

import { useParams } from 'next/navigation';
import { PageHero } from '@/components/site/page-hero';
import { ProductGrid } from '@/components/site/product-card';
import { type Any, useData } from '@/lib/api';

export default function VendorPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, isError } = useData<Any>(`/storefront/vendors/${id}`);
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow={data?.district ?? 'Vendor'} title={data?.businessName ?? (isError ? 'Vendor not found' : 'Loading store')}>{data?.description}</PageHero>
      {!isError && <ProductGrid items={data?.products ?? []} loading={isPending} empty="This vendor has no products yet." />}
    </div>
  );
}
