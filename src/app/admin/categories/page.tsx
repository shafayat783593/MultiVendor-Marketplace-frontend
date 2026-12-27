'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Any, type Page, useData } from '@/lib/api';

const body = (v: Record<string, string>) => ({
  name: v.name,
  slug: v.slug,
  isActive: v.isActive === 'true',
});

function Fields({ c }: { c?: Any }) {
  return (
    <>
      <Field label="Name">
        <Input name="name" required minLength={2} defaultValue={c?.name} />
      </Field>
      <Field label="Slug" hint="Lowercase letters, numbers and dashes">
        <Input name="slug" required pattern="[a-z0-9\-]+" defaultValue={c?.slug} />
      </Field>
      <Field label="Visibility">
        <NativeSelect name="isActive" defaultValue={String(c?.isActive ?? true)}>
          <option value="true">Active</option>
          <option value="false">Hidden</option>
        </NativeSelect>
      </Field>
    </>
  );
}

export default function Categories() {
  const { data, isPending, isError } = useData<Page>('/categories', { limit: 100 });
  return (
    <>
      <PageHeader title="Categories">
        <FormDialog
          title="New category"
          trigger={
            <Button>
              <Plus />
              New category
            </Button>
          }
          request={(v) => ({ path: '/categories', body: body(v) })}
        >
          <Fields />
        </FormDialog>
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        searchText={(c) => c.name}
        columns={[
          { header: 'Name', cell: (c) => <b>{c.name}</b> },
          { header: 'Slug', cell: (c) => c.slug },
          {
            header: 'Status',
            cell: (c) => <StatusBadge status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />,
          },
          {
            header: '',
            className: 'text-right whitespace-nowrap',
            cell: (c) => (
              <>
                <FormDialog
                  title="Edit category"
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Edit">
                      <Pencil />
                    </Button>
                  }
                  request={(v) => ({ path: `/categories/${c.id}`, method: 'PATCH', body: body(v) })}
                >
                  <Fields c={c} />
                </FormDialog>
                <FormDialog
                  destructive
                  title="Delete category?"
                  description={c.name}
                  submit="Delete"
                  success="Deleted"
                  trigger={
                    <Button variant="ghost" size="icon" aria-label="Delete">
                      <Trash2 />
                    </Button>
                  }
                  request={() => ({ path: `/categories/${c.id}`, method: 'DELETE' })}
                />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
