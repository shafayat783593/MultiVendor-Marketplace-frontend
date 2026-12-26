'use client';

import { Eye, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@/components/dashboard/data-table';
import { FormDialog } from '@/components/dashboard/form-dialog';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { type Any, type Page, useData } from '@/lib/api';
import { formatDate } from '@/lib/formatMoney';

const FIELDS: [string, string][] = [
  ['Owner', 'ownerName'],
  ['Business type', 'businessType'],
  ['Phone', 'phone'],
  ['Email', 'email'],
  ['Address', 'address'],
  ['District', 'district'],
  ['Postal code', 'postalCode'],
  ['NID number', 'nidNumber'],
  ['Trade licence', 'tradeLicenseNo'],
  ['TIN', 'tinNumber'],
  ['Years in business', 'yearsInBusiness'],
  ['Website', 'website'],
  ['Bank', 'bankName'],
  ['Account name', 'bankAccountName'],
  ['Account number', 'bankAccountNumber'],
  ['Branch', 'bankBranch'],
  ['bKash', 'bkashNumber'],
];
const DOCS: [string, string][] = [
  ['NID document', 'nidDocumentUrl'],
  ['Trade licence document', 'tradeLicenseDocUrl'],
  ['Logo', 'logoUrl'],
];

function Detail({ s }: { s: Any }) {
  const set = (status: string) => (v: Record<string, string>) => ({
    path: `/sellers/${s.id}/status`,
    method: 'PATCH',
    body: { status, rejectionReason: v.rejectionReason },
  });
  const reason = (
    <Field label="Reason (the applicant will see this)">
      <Textarea name="rejectionReason" required minLength={5} rows={3} />
    </Field>
  );
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Eye />
          Review
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogTitle>{s.businessName}</DialogTitle>
        <DialogDescription>{s.description ?? 'No description.'}</DialogDescription>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {FIELDS.map(([label, key]) => (
            <div key={key}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="break-words font-medium">{s[key] ?? '—'}</dd>
            </div>
          ))}
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Product categories</dt>
            <dd className="font-medium">{s.productCategories?.join(', ') || '—'}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">
          {DOCS.map(
            ([label, key]) =>
              s[key] && (
                <Button key={key} asChild size="sm" variant="secondary">
                  <a href={s[key]} target="_blank" rel="noreferrer">
                    {label}
                    <ExternalLink />
                  </a>
                </Button>
              ),
          )}
        </div>
        {s.rejectionReason && (
          <p className="rounded-lg bg-muted p-3 text-sm">Last reason: {s.rejectionReason}</p>
        )}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          {s.status !== 'APPROVED' && (
            <FormDialog
              title="Approve this vendor?"
              description={s.businessName}
              submit="Approve"
              success="Vendor approved"
              trigger={<Button>Approve</Button>}
              request={set('APPROVED')}
            />
          )}
          {s.status === 'PENDING' && (
            <FormDialog
              destructive
              title="Reject application"
              submit="Reject"
              success="Application rejected"
              trigger={<Button variant="destructive">Reject</Button>}
              request={set('REJECTED')}
            >
              {reason}
            </FormDialog>
          )}
          {s.status === 'APPROVED' && (
            <FormDialog
              destructive
              title="Suspend vendor"
              submit="Suspend"
              success="Vendor suspended"
              trigger={<Button variant="destructive">Suspend</Button>}
              request={set('SUSPENDED')}
            >
              {reason}
            </FormDialog>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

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
        searchText={(s) => `${s.businessName} ${s.ownerName} ${s.email} ${s.phone}`}
        toolbar={
          <NativeSelect
            aria-label="Filter by status"
            className="w-44"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </NativeSelect>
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
          { header: 'District', cell: (s) => s.district ?? '—' },
          { header: 'Applied', cell: (s) => formatDate(s.createdAt) },
          { header: 'Status', cell: (s) => <StatusBadge status={s.status} /> },
          { header: '', className: 'text-right', cell: (s) => <Detail s={s} /> },
        ]}
      />
    </>
  );
}
