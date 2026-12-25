'use client';

import { ResourcePage } from '@/components/dashboard/resource-page';

export default function Page() {
  return <ResourcePage title="Admin accounts (Super Admin only)" endpoint="/api/v1/users/admins" columns={[['Name', (r) => r.fullName],['Email', (r) => r.email],['Status', (r) => r.status]]} create={{ label: 'Add admin', path: '/api/v1/users/admins', fields: [{ name: 'fullName', label: 'Name' }, { name: 'email', label: 'Email', type: 'email' }, { name: 'password', label: 'Password', type: 'password' }] }} actions={[{ label: 'Remove admin', path: (r) => `/api/v1/users/admins/${r.id}`, body: () => ({ status: 'CUSTOMER' }) }]} />;
}
