'use client';

import { Loader2, Plus } from 'lucide-react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetMe } from '@/hooks/auth.hook';
import { formValues, type Page, type SiteSettings, useChange, useData } from '@/lib/api';

function Admins() {
  const { data, isPending, isError } = useData<Page>('/users/admins');
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Administrators</h2>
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
      </div>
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

function ContactDetails() {
  const { data, isPending, isError } = useData<SiteSettings | null>('/storefront/settings');
  const change = useChange();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact details</CardTitle>
        <p className="text-sm text-muted-foreground">
          Shown on the public contact page. Leave a field empty to hide it.
        </p>
      </CardHeader>
      <CardContent>
        {isPending && <Skeleton className="h-40" />}
        {isError && (
          <p className="text-sm text-muted-foreground">Could not load data. Please refresh.</p>
        )}
        {data !== undefined && (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const empty = { supportEmail: '', supportPhone: '', address: '' };
              change.mutate({
                path: '/storefront/settings',
                method: 'PUT',
                body: { ...empty, ...formValues(e.currentTarget) },
                success: 'Settings saved',
              });
            }}
          >
            <Field label="Support email">
              <Input name="supportEmail" type="email" defaultValue={data?.supportEmail} />
            </Field>
            <Field label="Support phone">
              <Input
                name="supportPhone"
                type="tel"
                maxLength={30}
                defaultValue={data?.supportPhone}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Address">
                <Input name="address" maxLength={200} defaultValue={data?.address} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={change.isPending}>
                {change.isPending && <Loader2 className="animate-spin" />}
                Save
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function Settings() {
  const { data: user } = useGetMe();
  return (
    <>
      <PageHeader title="Settings" description="Site details and administrator access." />
      <ContactDetails />
      {user?.role === 'SUPER_ADMIN' && <Admins />}
    </>
  );
}
