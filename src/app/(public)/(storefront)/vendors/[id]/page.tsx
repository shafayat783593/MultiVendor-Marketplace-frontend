'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { ProductGrid } from '@/components/modules/storefront/ProductGrid';
import { apiFetch } from '@/lib/apiClient';

export default function VendorPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useQuery({ queryKey: ['vendor', id], queryFn: () => apiFetch<{ data: { businessName: string; products: unknown[] } }>(`/api/v1/storefront/vendors/${id}`) });
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {isLoading && <p>Loading…</p>}
      {error && <p>Vendor not found.</p>}
      <h1 className="text-3xl font-bold">{data?.data.businessName}</h1>
      {data && !data.data.products.length && <p className="text-muted-foreground">No products yet.</p>}
      <ProductGrid items={data?.data.products ?? []} />
    </div>
  );
}
