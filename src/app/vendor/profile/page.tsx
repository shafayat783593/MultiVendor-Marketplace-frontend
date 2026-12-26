"use client";

import { VendorProfileCard } from "@/components/vendor/profile.card";

// export const metadata: Metadata = {
//     title: "Profile & Settings",
//     description: "View your account and profile details.",
// };

import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formValues, useChange, useData } from '@/lib/api';

const FIELDS = [['businessName', 'Business name'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['district', 'District'], ['postalCode', 'Postal code'], ['website', 'Website'], ['bankName', 'Bank'], ['bankAccountName', 'Account name'], ['bankAccountNumber', 'Account number'], ['bankBranch', 'Branch'], ['bkashNumber', 'bKash number']] as const;

export default function VendorProfile() {
  const { data, isPending } = useData('/sellers/my-profile');
  const save = useChange();
  if (isPending) return <Skeleton className="h-96 rounded-2xl" />;
  return (
    <>
      <PageHeader title="Store profile" description="Identity and licence details are locked after approval."><StatusBadge status={data?.status ?? 'PENDING'} /></PageHeader>
      <Card>
        <CardContent className="pt-6">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate({ path: '/sellers/my-profile', method: 'PATCH', body: formValues(e.currentTarget), success: 'Profile updated' }); }}>
            {FIELDS.map(([name, label]) => <Field key={name} label={label}><Input name={name} defaultValue={data?.[name] ?? ''} /></Field>)}
            <div className="sm:col-span-2"><Field label="Description"><Textarea name="description" rows={4} minLength={30} defaultValue={data?.description ?? ''} /></Field></div>
            <Button type="submit" className="sm:col-span-2 sm:w-fit" disabled={save.isPending}>Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
