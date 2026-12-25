'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Categories" endpoint="/api/v1/categories" edit={{ path: (r) => `/api/v1/categories/${r.id}`, fields: [{ name: 'name', label: 'Name' }], map: (v, r) => ({ name: v.name, slug: r.slug }) }} actions={[{ label: 'Deactivate', show: (r) => r.isActive, path: (r) => `/api/v1/categories/${r.id}`, body: (r) => ({ name: r.name, slug: r.slug, isActive: false }) }, { label: 'Activate', show: (r) => !r.isActive, path: (r) => `/api/v1/categories/${r.id}`, body: (r) => ({ name: r.name, slug: r.slug, isActive: true }) }]} columns={[['Name', (r) => r.name],['Active', (r) => r.isActive ? 'Yes' : 'No']]} create={{ label: 'Add category', path: '/api/v1/categories', fields: [{ name: 'name', label: 'Name' }], map: (v) => ({ ...v, slug: v.name.toLowerCase().replace(/\s+/g, '-') }) }} />;
}
