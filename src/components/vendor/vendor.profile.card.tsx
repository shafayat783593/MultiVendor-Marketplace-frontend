'use client';

import {
  AlertCircle,
  Building2,
  Camera,
  CreditCard,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useChange } from '@/lib/api';
import { getApiErrorMessage, uploadFiles } from '@/lib/apiClient';
import type { VendorProfileData } from '@/types';

// interface VendorProfileCardProps {
//   profile: VendorProfileData;
//   onEdit?: () => void;
//   onUpdated?: () => void;
// }

function getInitials(name?: string | null) {
  if (!name) return 'ST';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function maskAccount(acc?: string | null) {
  if (!acc) return null;
  return acc.length > 4 ? `•••• ${acc.slice(-4)}` : acc;
}

// function MediaUploadControl({
//   field,
//   label,
//   className,
//   onUploaded,
// }: {
//   field: 'logoUrl' | 'bannerUrl';
//   label: string;
//   className?: string;
//   onUploaded?: () => void;
// }) {
//   const save = useChange();
//   const [uploading, setUploading] = useState(false);

//   const handleFile = async (file: File) => {
//     setUploading(true);
//     try {
//       const [uploaded] = await uploadFiles([file], 'stores');
//       if (uploaded) {
//         save.mutate(
//           {
//             path: '/sellers/my-profile',
//             method: 'PATCH',
//             body: { [field]: uploaded.url },
//             success: 'Picture updated',
//           },
//           { onSuccess: () => onUploaded?.() }
//         );
//       }
//     } catch (error) {
//       toast.error(getApiErrorMessage(error));
//     } finally {
//       setUploading(false);
//     }
//   };

//   const busy = uploading || save.isPending;

//   return (
//     <label className={className}>
//       <Input
//         type="file"
//         accept="image/*"
//         className="sr-only"
//         disabled={busy}
//         onChange={(e) => {
//           const file = e.target.files?.[0];
//           if (file) void handleFile(file);
//           e.currentTarget.value = '';
//         }}
//       />
//       <span className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background/90 px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-sm transition hover:bg-accent">
//         <Camera className="size-3.5" />
//         {busy ? 'Uploading…' : label}
//       </span>
//     </label>
//   );
// }

export const VendorProfileCard = ({ profile }: { profile: VendorProfileData }) => {
  const location = [profile.address, profile.district, profile.postalCode]
    .filter(Boolean)
    .join(', ');

  const hasBank = Boolean(profile.bankName || profile.bankAccountName || profile.bankAccountNumber);

  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-xs">
      {/* Banner */}
      <div className="relative h-32 w-full bg-gradient-to-r from-primary via-primary/90 to-emerald-600 sm:h-40">
        {profile.bannerUrl ? (
          // biome-ignore lint/performance/noImgElement: seller upload
          <img
            src={profile.bannerUrl}
            alt={`${profile.businessName ?? 'Store'} banner`}
            className="size-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        {/* <div className="absolute top-3 left-3 flex items-center gap-2">
                    <StatusBadge status={profile.status ?? "PENDING"} />
                </div> */}

        {/* <MediaUploadControl
                    field="bannerUrl"
                    label="Change banner"
                    className="absolute right-3 bottom-3"
                    onUploaded={onUpdated}
                /> */}
      </div>

      {/* Identity Header */}
      <CardHeader className="relative pt-0 pb-4">
        <div className="-mt-11 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-3.5">
            <div className="relative shrink-0">
              <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-accent text-xl font-bold text-accent-foreground shadow-sm sm:size-24">
                {profile.logoUrl ? (
                  // biome-ignore lint/performance/noImgElement: seller upload
                  <img
                    src={profile.logoUrl}
                    alt={profile.businessName ?? 'Store logo'}
                    className="size-full object-cover"
                  />
                ) : (
                  getInitials(profile.businessName)
                )}
              </div>
              {/* <MediaUploadControl
                                field="logoUrl"
                                label="Logo"
                                className="absolute -right-2 -bottom-2"
                                onUploaded={onUpdated}
                            /> */}
            </div>

            <div className="min-w-0 pb-1">
              <h2 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {profile.businessName || 'Untitled store'}
              </h2>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Store className="size-3.5" />
                  {profile.businessType || 'Storefront'}
                </span>
                {profile.ownerName ? <span>· {profile.ownerName}</span> : null}
              </p>
            </div>
          </div>
          <StatusBadge status={profile.status ?? 'PENDING'} />

          {/* {onEdit ? (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onEdit}
                            className="w-fit gap-1.5"
                        >
                            <Pencil className="size-3.5" />
                            Edit details
                        </Button>
                    ) : null} */}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {profile.description ||
            'No store description yet. Add at least 30 characters so buyers know what you sell.'}
        </p>

        {profile.rejectionReason ? (
          <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
            <span className="font-semibold">Review note: </span>
            {profile.rejectionReason}
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-5 border-t border-border/70 pt-5">
        {/* Contact & Location */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <MetaItem icon={Mail} label="Email" value={profile.email} />
          <MetaItem icon={Phone} label="Phone" value={profile.phone} />
          <MetaItem icon={MapPin} label="Location" value={location || null} />
          <MetaItem
            icon={Globe}
            label="Website"
            value={profile.website}
            href={profile.website ?? undefined}
          />
          <MetaItem
            icon={ShieldCheck}
            label="KYC status"
            value={profile.status === 'APPROVED' ? 'Verified' : 'Pending / Locked'}
          />
        </div>

        {/* Payouts */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <Building2 className="size-3.5" />
              Bank settlement
            </div>
            {hasBank ? (
              <div className="mt-2 space-y-0.5 text-sm">
                <p className="font-medium text-foreground">
                  {profile.bankName || 'Bank'}
                  {profile.bankBranch ? ` · ${profile.bankBranch}` : ''}
                </p>
                <p className="text-muted-foreground">
                  {profile.bankAccountName || 'Account holder'}
                  {profile.bankAccountNumber ? ` · ${maskAccount(profile.bankAccountNumber)}` : ''}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground/75">No bank account added</p>
            )}
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <Wallet className="size-3.5" />
              Mobile wallet
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CreditCard className="size-4 text-muted-foreground" />
              <span
                className={
                  profile.bkashNumber ? 'font-medium text-foreground' : 'text-muted-foreground/75'
                }
              >
                {profile.bkashNumber ? `bKash · ${profile.bkashNumber}` : 'No bKash number added'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

function MetaItem({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail;
  label: string;
  value?: string | null;
  href?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border/60 bg-background/60 p-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {value ? (
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-sm font-medium text-primary hover:underline"
            >
              {value}
            </a>
          ) : (
            <p className="truncate text-sm font-medium text-foreground">{value}</p>
          )
        ) : (
          <p className="text-sm text-muted-foreground/75">Not set</p>
        )}
      </div>
    </div>
  );
}

export function VendorProfileCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/80 bg-card">
      <Skeleton className="h-32 w-full rounded-none sm:h-40" />
      <CardHeader className="space-y-3 pt-0 pb-4">
        <div className="-mt-11 flex items-end gap-3.5">
          <Skeleton className="size-20 rounded-2xl border-4 border-card sm:size-24" />
          <div className="space-y-2 pb-1">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-4 w-full max-w-xl" />
      </CardHeader>
      <CardContent className="grid gap-3 border-t border-border/70 pt-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-16 rounded-lg" />
      </CardContent>
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function VendorProfileCardError({
  title = 'Something went wrong',
  message = "We couldn't load this data. Please try again.",
  onRetry,
  isRetrying = false,
}: ErrorStateProps) {
  return (
    <Card role="alert" className="border-destructive/30 bg-card shadow-xs">
      <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center">
        <div className="flex size-10 items-center justify-center rounded-full bg-destructive/12 text-destructive">
          <AlertCircle className="size-5" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
        </div>

        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className="mt-1 gap-1.5"
          >
            <RefreshCw className={`size-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? 'Retrying…' : 'Try again'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
