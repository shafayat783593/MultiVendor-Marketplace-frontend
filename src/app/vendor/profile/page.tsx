'use client';

import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/dashboard/widgets';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import {
  VendorProfileCard,
  VendorProfileCardError,
  VendorProfileCardSkeleton,
} from '@/components/vendor/vendor.profile.card';
import { useGetMyVendorProfile, useUpdateMyVendorProfile } from '@/hooks/vendor.hook';
import { formValues } from '@/lib/api';

const FIELDS = [
  ['businessName', 'Business name'],
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['address', 'Address'],
  ['district', 'District'],
  ['postalCode', 'Postal code'],
  ['website', 'Website'],
  ['bankName', 'Bank'],
  ['bankAccountName', 'Account name'],
  ['bankAccountNumber', 'Account number'],
  ['bankBranch', 'Branch'],
  ['bkashNumber', 'bKash number'],
] as const;

export default function VendorProfile() {
  const { data, isPending, isError } = useGetMyVendorProfile();
  const updateProfile = useUpdateMyVendorProfile();
  const [isEdit, setIsEdit] = useState(false);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const raw = formValues(e.currentTarget) as Record<string, string>;
    const payload = Object.fromEntries(
      Object.entries(raw).map(([key, value]) => [key, value.trim() || null])
    );
    updateProfile.mutate(payload, {
      onSuccess: () => {
        setIsEdit(false);
      },
    });
  };
  if (isPending) return <VendorProfileCardSkeleton />;
  if (isError) return <VendorProfileCardError />;
  return (
    <>
      <PageHeader
        title="Store profile"
        description="Identity and licence details are locked after approval."
      ></PageHeader>

      <Card>
        <CardContent className="pt-6 relative">
          {isEdit ? (
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              {FIELDS.map(([name, label]) => (
                <Field key={name} label={label}>
                  <Input name={name} defaultValue={data.data[name] || ''} />
                </Field>
              ))}
              <div className="sm:col-span-2">
                <Field label="Description">
                  <Textarea
                    name="description"
                    rows={4}
                    minLength={30}
                    defaultValue={data?.data.description ?? ''}
                  />
                </Field>
              </div>
              <Button
                type="submit"
                className="sm:col-span-2 sm:w-fit"
                disabled={updateProfile.isPending}
              >
                Save changes
              </Button>
            </form>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEdit(true)}
                className="w-fit gap-1.5 absolute z-10 border-none bg-white-500"
              >
                <Pencil className="size-4 text-muted-foreground" />
              </Button>
              <VendorProfileCard profile={data?.data} />
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
