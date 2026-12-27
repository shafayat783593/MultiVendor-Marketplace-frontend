'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ProductImage } from '@/components/site/product-card';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Any, type Page, useData } from '@/lib/api';
import { getApiErrorMessage, uploadFiles } from '@/lib/apiClient';
import { formatMoney } from '@/lib/formatMoney';
import { stockOf } from '@/lib/product';
import { DataTable } from './data-table';
import { FormDialog } from './form-dialog';
import { PageHeader, StatusFilter } from './widgets';

const STATUSES = ['DRAFT', 'ACTIVE', 'INACTIVE'];

const productCell = (p: Any) => (
  <div className="flex items-center gap-3">
    <ProductImage src={p.imageUrl} alt="" className="size-11 shrink-0 rounded-lg" />
    <div>
      <p className="font-medium">{p.name}</p>
      <p className="text-xs text-muted-foreground">{p.sku}</p>
    </div>
  </div>
);

function ProductFields({ product }: { product?: Any }) {
  const categories = useData<Page>('/categories', { limit: 100 });
  const suppliers = useData<Page>('/suppliers', { limit: 100 });
  const [image, setImage] = useState<{ url: string; publicId: string }>();
  const [uploading, setUploading] = useState(false);
  return (
    <>
      <Field label="Name">
        <Input name="name" required minLength={2} defaultValue={product?.name} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SKU">
          <Input name="sku" required defaultValue={product?.sku} />
        </Field>
        <Field label="Status">
          <NativeSelect name="status" defaultValue={product?.status ?? 'ACTIVE'}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Price (৳)">
          <Input
            name="priceBdt"
            type="number"
            min={1}
            step="0.01"
            required
            defaultValue={product?.priceBdt}
          />
        </Field>
        <Field label="Old price (৳)" hint="Shows a discount badge">
          <Input
            name="compareAtPriceBdt"
            type="number"
            min={1}
            step="0.01"
            defaultValue={product?.compareAtPriceBdt ?? ''}
          />
        </Field>
        {categories.data && (
          <Field label="Category">
            <NativeSelect name="categoryId" required defaultValue={product?.categoryId}>
              {categories.data.data.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
        {suppliers.data && (
          <Field label="Supplier">
            <NativeSelect name="supplierId" defaultValue={product?.supplierId ?? ''}>
              <option value="">None</option>
              {suppliers.data.data.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.businessName}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
      </div>
      <Field label="Description">
        <Textarea
          name="description"
          required
          minLength={10}
          rows={4}
          defaultValue={product?.description}
        />
      </Field>
      <Field label="Features" hint="One per line, up to 8">
        <Textarea
          name="features"
          rows={4}
          defaultValue={product?.features?.join('\n')}
          placeholder={'Breathable knit upper\nRecycled laces'}
        />
      </Field>
      <Field label="Photo" hint={uploading ? 'Uploading…' : undefined}>
        <Input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setUploading(true);
            try {
              const [uploaded] = await uploadFiles([file], 'products');
              setImage(uploaded);
            } catch (error) {
              toast.error(getApiErrorMessage(error));
            }
            setUploading(false);
          }}
        />
      </Field>
      {(image?.url ?? product?.imageUrl) && (
        <ProductImage
          src={image?.url ?? product?.imageUrl}
          alt="Preview"
          className="size-24 rounded-xl"
        />
      )}
      {image && (
        <>
          <input type="hidden" name="imageUrl" value={image.url} />
          <input type="hidden" name="imagePublicId" value={image.publicId} />
        </>
      )}
    </>
  );
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || `item-${Date.now()}`;
// an emptied optional field must still reach the server so it can be cleared
const body = (v: Record<string, string>) => ({
  ...v,
  slug: slugify(v.name ?? ''),
  compareAtPriceBdt: v.compareAtPriceBdt ?? '',
  // the textarea has one feature per line
  features: (v.features ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8),
});

export function VendorProducts() {
  const { data, isPending, isError } = useData<Page>('/products/mine', { limit: 100 });
  return (
    <>
      <PageHeader title="Products" description="Your catalogue.">
        <FormDialog
          title="Add product"
          trigger={
            <Button>
              <Plus />
              Add product
            </Button>
          }
          request={(v) => ({ path: '/products', body: body(v) })}
        >
          <ProductFields />
        </FormDialog>
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        empty="No products yet. Add your first one."
        searchText={(p) => `${p.name} ${p.sku} ${p.status}`}
        columns={[
          { header: 'Product', cell: productCell },
          { header: 'Category', cell: (p) => p.category?.name },
          { header: 'Price', cell: (p) => formatMoney(p.priceBdt) },
          { header: 'Stock', cell: (p) => (p.inventory ? stockOf(p) : '—') },
          { header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
          {
            header: '',
            className: 'text-right whitespace-nowrap',
            cell: (p) => (
              <>
                <FormDialog
                  title="Edit product"
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Edit">
                      <Pencil />
                    </Button>
                  }
                  request={(v) => ({ path: `/products/${p.id}`, method: 'PATCH', body: body(v) })}
                >
                  <ProductFields product={p} />
                </FormDialog>
                <FormDialog
                  destructive
                  title="Delete product?"
                  description={p.name}
                  submit="Delete"
                  success="Deleted"
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Delete">
                      <Trash2 />
                    </Button>
                  }
                  request={() => ({ path: `/products/${p.id}`, method: 'DELETE' })}
                />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

export function AdminProducts() {
  const [status, setStatus] = useState('');
  const { data, isPending, isError } = useData<Page>('/products/all', {
    limit: 100,
    status: status || undefined,
  });
  return (
    <>
      <PageHeader title="Products" description="Moderate every listing." />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(p) => `${p.name} ${p.sku} ${p.seller?.businessName} ${p.status}`}
        empty="No products found."
        toolbar={
          <StatusFilter value={status} onChange={setStatus} options={[...STATUSES, 'ARCHIVED']} />
        }
        columns={[
          { header: 'Product', cell: productCell },
          { header: 'Seller', cell: (p) => p.seller?.businessName },
          { header: 'Price', cell: (p) => formatMoney(p.priceBdt) },
          { header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (p) => (
              <FormDialog
                title="Moderate product"
                description={p.name}
                trigger={
                  <Button size="sm" variant="outline">
                    Moderate
                  </Button>
                }
                request={(v) => ({ path: `/products/${p.id}/moderate`, method: 'PATCH', body: v })}
              >
                <Field label="Status">
                  <NativeSelect
                    name="status"
                    defaultValue={p.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
                  >
                    <option value="ACTIVE">Active: shown in the shop</option>
                    <option value="INACTIVE">Inactive: hidden from the shop</option>
                  </NativeSelect>
                </Field>
              </FormDialog>
            ),
          },
        ]}
      />
    </>
  );
}
