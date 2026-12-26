'use client';

import { Plus } from 'lucide-react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import RoleGuard from '@/components/auth/role-guard';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Page, useData } from '@/lib/api';

function Admins() {
  const { data, isPending, isError } = useData<Page>('/users/admins');
  return (
    <>
      <PageHeader title="Administrators">
        <FormDialog
          title="Add admin"
          success="Admin created"
          trigger={
            <Button>
              <Plus />
              Add admin
            </Button>
          }
          request={(v) => ({ path: '/users/admins', body: v })}
        >
          <Field label="Full name">
            <Input name="fullName" required />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" required />
          </Field>
          <Field label="Password">
            <Input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </Field>
        </FormDialog>
      </PageHeader>
      <DataTable
        loading={isPending}
        error={isError}
        rows={data?.data}
        columns={[
          { header: 'Name', cell: (u) => <b>{u.fullName}</b> },
          { header: 'Email', cell: (u) => u.email },
          { header: 'Status', cell: (u) => <StatusBadge status={u.status} /> },
          {
            header: '',
            className: 'text-right',
            cell: (u) => (
              <FormDialog
                destructive
                title="Remove admin access?"
                description={u.email}
                submit="Remove"
                trigger={
                  <Button size="sm" variant="outline">
                    Remove
                  </Button>
                }
                request={() => ({
                  path: `/users/admins/${u.id}`,
                  method: 'PATCH',
                  body: { status: 'CUSTOMER' },
                })}
              />
            ),
          },
        ]}
      />
    </>
  );
}

export default function Settings() {
  return (
    <RoleGuard roles={['SUPER_ADMIN']}>
      <Admins />
    </RoleGuard>
  );
}
