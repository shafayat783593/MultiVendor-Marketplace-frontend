'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/widgets';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  VendorProfileCard,
  VendorProfileCardError,
  VendorProfileCardSkeleton,
} from '@/components/vendor/vendor.profile.card';
import { useGetMyVendorProfile } from '@/hooks/vendor.hook';
import { formValues, useChange, useData } from '@/lib/api';
import { getApiErrorMessage, uploadFiles } from '@/lib/apiClient';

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

/** Uploads a picture and saves it on the store right away */
// function StoreImage({
//     field,
//     label,
//     current,
// }: {
//     field: "logoUrl" | "bannerUrl";
//     label: string;
//     current?: string;
// }) {
//     const save = useChange();

//     const upload = async (file: File) => {
//         try {
//             const [uploaded] = await uploadFiles([file], "stores");
//             if (uploaded) {
//                 save.mutate({
//                     path: "/sellers/my-profile",
//                     method: "PATCH",
//                     body: { [field]: uploaded.url },
//                     success: "Picture updated",
//                 });
//             }
//         } catch (error) {
//             toast.error(getApiErrorMessage(error));
//         }
//     };

//     return (
//         <div className="space-y-2">
//             <Field label={label}>
//                 <Input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => {
//                         const file = e.target.files?.[0];
//                         if (file) upload(file);
//                     }}
//                 />
//             </Field>
//             {/* biome-ignore lint/performance/noImgElement: seller upload */}
//             {current && (
//                 <img
//                     src={current}
//                     alt={label}
//                     className="h-24 rounded-xl object-cover"
//                 />
//             )}
//         </div>
//     );
// }

export default function VendorProfile() {
  // const { data, isPending } = useData('/sellers/my-profile');
  const { data, isPending, isError } = useGetMyVendorProfile();
  const [isEdit, setIsEdit] = useState(false);
  // const save = useChange();
  // if (isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (isPending) return <VendorProfileCardSkeleton />;
  if (isError) return <VendorProfileCardError />;
  return (
    <>
      <PageHeader
        title="Store profile"
        description="Identity and licence details are locked after approval."
      >
        {/* <StatusBadge status={data?.data.status ?? "PENDING"} /> */}
      </PageHeader>
      {/* pictures of the public store page */}
      {/* <Card>
                <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
                    <StoreImage
                        field="logoUrl"
                        label="Store logo"
                        current={data?.data.logoUrl ?? ""}
                    />
                    <StoreImage
                        field="bannerUrl"
                        label="Cover banner (wide picture)"
                        current={data?.data.bannerUrl ?? ""}
                    />
                </CardContent>
            </Card> */}
      <Card>
        <CardContent className="pt-6">
          {/* <form
                        className="grid gap-4 sm:grid-cols-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            save.mutate({
                                path: "/sellers/my-profile",
                                method: "PATCH",
                                body: formValues(e.currentTarget),
                                success: "Profile updated",
                            });
                        }}
                    >
                        {FIELDS.map(([name, label]) => (
                            <Field key={name} label={label}>
                                <Input
                                    name={name}
                                    defaultValue={data?.[name] ?? ""}
                                />
                            </Field>
                        ))}
                        <div className="sm:col-span-2">
                            <Field label="Description">
                                <Textarea
                                    name="description"
                                    rows={4}
                                    minLength={30}
                                    defaultValue={data?.description ?? ""}
                                />
                            </Field>
                        </div>
                        <Button
                            type="submit"
                            className="sm:col-span-2 sm:w-fit"
                            disabled={save.isPending}
                        >
                            Save changes
                        </Button>
                    </form> */}
          <VendorProfileCard profile={data?.data} />
        </CardContent>
      </Card>
    </>
  );
}
