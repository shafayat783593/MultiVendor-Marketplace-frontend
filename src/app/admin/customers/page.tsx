'use client';

import { useState } from 'react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type Page, useData } from '@/lib/api';

export default function Customers() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError } = useData<Page>('/users/customers', { page });
  const pages = data?.meta?.totalPages ?? 1;
  return (
    <>
      <PageHeader title="Customers">
        {pages > 1 && (
          <div className="flex items-center gap-2 text-sm">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Newer
            </Button>
            {page} / {pages}
            <Button
              size="sm"
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Older
            </Button>
          </div>
        )}
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(u) => `${u.fullName} ${u.email}`}
        columns={[
          { header: 'Name', cell: (u) => <b>{u.fullName}</b> },
          { header: 'Email', cell: (u) => u.email },
          { header: 'Status', cell: (u) => <StatusBadge status={u.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (u) => {
              const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
              const label = next === 'ACTIVE' ? 'Activate' : 'Suspend';
              return (
                <FormDialog
                  destructive={next === 'SUSPENDED'}
                  title={`${label} customer?`}
                  description={u.email}
                  submit={label}
                  trigger={
                    <Button size="sm" variant="outline">
                      {label}
                    </Button>
                  }
                  request={() => ({
                    path: `/users/customers/${u.id}/status`,
                    method: 'PATCH',
                    body: { status: next },
                  })}
                />
              );
            },
          },
        ]}
      />
    </>
  );
}
