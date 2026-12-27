'use client';

import { useState } from 'react';
import { DataTable } from '@/components/dashboard/data-table';
import { VendorReview } from '@/components/dashboard/vendor-review';
import { PageHeader, StatusFilter } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { type Page, useData } from '@/lib/api';
import { formatDate } from '@/lib/formatMoney';

export default function AdminVendors() {
  const [status, setStatus] = useState('');
  const { data, isPending, isError } = useData<Page>('/sellers', {
    limit: 100,
    status: status || undefined,
  });
  return (
    <>
      <PageHeader title="Vendors" description="Review applications and manage sellers." />
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        empty="No applications."
        searchText={(s) =>
          `${s.businessName} ${s.ownerName} ${s.email} ${s.phone} ${s.tradeLicenseNo}`
        }
        toolbar={
          <StatusFilter
            value={status}
            onChange={setStatus}
            options={['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']}
          />
        }
        columns={[
          {
            header: 'Business',
            cell: (s) => (
              <>
                <b>{s.businessName}</b>
                <p className="text-xs text-muted-foreground">{s.ownerName}</p>
              </>
            ),
          },
          {
            header: 'Contact',
            cell: (s) => (
              <>
                {s.phone}
                <p className="text-xs text-muted-foreground">{s.email}</p>
              </>
            ),
          },
          { header: 'Trade licence', cell: (s) => s.tradeLicenseNo ?? '—' },
          { header: 'Applied', cell: (s) => formatDate(s.createdAt) },
          { header: 'Status', cell: (s) => <StatusBadge status={s.status} /> },
          { header: '', className: 'text-right', cell: (s) => <VendorReview s={s} /> },
        ]}
      />
    </>
  );
}
