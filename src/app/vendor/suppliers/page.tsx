'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Suppliers" endpoint="/api/v1/suppliers" edit={{ path: (r) => `/api/v1/suppliers/${r.id}`, fields: [{ name: 'businessName', label: 'Business name' }, { name: 'contactPerson', label: 'Contact person' }, { name: 'phone', label: 'Phone' }, { name: 'email', label: 'Email' }, { name: 'address', label: 'Address' }] }} columns={[['Business', (r) => r.businessName],['Contact', (r) => r.contactPerson],['Phone', (r) => r.phone],['Status', (r) => r.status]]} create={{ label: 'Add supplier', path: '/api/v1/suppliers', fields: [{ name: 'businessName', label: 'Business name' }, { name: 'contactPerson', label: 'Contact person' }, { name: 'phone', label: 'Phone (01XXXXXXXXX)' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'address', label: 'Address' }] }} actions={[{ label: 'Deactivate', show: (r) => r.status === 'ACTIVE', path: (r) => `/api/v1/suppliers/${r.id}/status`, body: () => ({ status: 'INACTIVE' }) }, { label: 'Activate', show: (r) => r.status === 'INACTIVE', path: (r) => `/api/v1/suppliers/${r.id}/status`, body: () => ({ status: 'ACTIVE' }) }]} />;
}
