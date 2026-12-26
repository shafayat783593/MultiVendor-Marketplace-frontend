'use client';

import { Pencil, Plus } from 'lucide-react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Any, type Page, useData } from '@/lib/api';

function Fields({ s }: { s?: Any }) {
  return (
    <>
      {(
        [
          ['businessName', 'Business name', 'text'],
          ['contactPerson', 'Contact person', 'text'],
          ['phone', 'Phone', 'tel'],
          ['email', 'Email', 'email'],
          ['address', 'Address', 'text'],
        ] as const
      ).map(([name, label, type]) => (
        <Field key={name} label={label}>
          <Input name={name} type={type} required defaultValue={s?.[name]} />
        </Field>
      ))}
    </>
  );
}

export default function Suppliers() {
  const { data, isPending, isError } = useData<Page>('/suppliers', { limit: 100 });
  return (
    <>
      <PageHeader title="Suppliers">
        <FormDialog
          title="Add supplier"
          trigger={
            <Button>
              <Plus />
              Add supplier
            </Button>
          }
          request={(v) => ({ path: '/suppliers', body: v })}
        >
          <Fields />
        </FormDialog>
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(s) => `${s.businessName} ${s.contactPerson}`}
        columns={[
          {
            header: 'Supplier',
            cell: (s) => (
              <>
                <b>{s.businessName}</b>
                <p className="text-xs text-muted-foreground">{s.address}</p>
              </>
            ),
          },
          { header: 'Contact', cell: (s) => s.contactPerson },
          {
            header: 'Phone / email',
            cell: (s) => (
              <>
                {s.phone}
                <p className="text-xs text-muted-foreground">{s.email}</p>
              </>
            ),
          },
          { header: 'Status', cell: (s) => <StatusBadge status={s.status} /> },
          {
            header: '',
            className: 'text-right whitespace-nowrap',
            cell: (s) => {
              const next = s.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
              return (
                <>
                  <FormDialog
                    title="Edit supplier"
                    trigger={
                      <Button variant="ghost" size="icon" aria-label="Edit">
                        <Pencil />
                      </Button>
                    }
                    request={(v) => ({ path: `/suppliers/${s.id}`, method: 'PATCH', body: v })}
                  >
                    <Fields s={s} />
                  </FormDialog>
                  <FormDialog
                    title={next === 'ACTIVE' ? 'Activate supplier?' : 'Deactivate supplier?'}
                    description={s.businessName}
                    submit="Confirm"
                    trigger={
                      <Button size="sm" variant="outline">
                        {next === 'ACTIVE' ? 'Activate' : 'Deactivate'}
                      </Button>
                    }
                    request={() => ({
                      path: `/suppliers/${s.id}/status`,
                      method: 'PATCH',
                      body: { status: next },
                    })}
                  />
                </>
              );
            },
          },
        ]}
      />
    </>
  );
}
