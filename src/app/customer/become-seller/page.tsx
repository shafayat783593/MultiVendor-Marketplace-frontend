'use client';

import { Check, Clock, Loader2, Upload, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/dashboard/widgets';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, formValues, useChange, useData } from '@/lib/api';
import { getApiErrorMessage, uploadFiles } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

const STEPS = ['Business', 'Contact', 'Documents', 'Payout'];
const CATEGORIES = [
  'Audio',
  'Gaming',
  'Mobile accessories',
  'Computers',
  'Smart home',
  'Cameras',
  'Wearables',
  'Other',
];

function FileField({ name, label, initial }: { name: string; label: string; initial?: string }) {
  const [url, setUrl] = useState(initial ?? '');
  const [busy, setBusy] = useState(false);
  return (
    <Field label={label} hint={busy ? 'Uploading…' : url ? 'Uploaded' : 'Image or PDF (optional)'}>
      <span className="flex items-center gap-2">
        {busy ? (
          <Loader2 className="size-5 animate-spin" />
        ) : url ? (
          <Check className="size-5 text-success" />
        ) : (
          <Upload className="size-5 text-muted-foreground" />
        )}
        <Input
          type="file"
          accept="image/*,application/pdf"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            try {
              const [uploaded] = await uploadFiles([file], 'vendor-documents');
              setUrl(uploaded?.url ?? '');
            } catch (error) {
              toast.error(getApiErrorMessage(error));
            }
            setBusy(false);
          }}
        />
      </span>
      <input type="hidden" name={name} value={url} />
    </Field>
  );
}

function ApplicationForm({ previous }: { previous?: Any }) {
  const [step, setStep] = useState(0);
  const send = useChange();
  const v = (name: string) => previous?.[name] ?? '';
  const panel = (i: number) => cn('grid gap-4 sm:grid-cols-2', step !== i && 'hidden');

  // validate only the visible step before moving on
  const next = (button: HTMLButtonElement) => {
    const fields =
      button.form
        ?.querySelector(`[data-step="${step}"]`)
        ?.querySelectorAll<HTMLInputElement>('input,select,textarea') ?? [];
    for (const field of fields) if (!field.reportValidity()) return;
    if (step === 0 && !button.form?.querySelector('input[name=productCategories]:checked')) {
      toast.error('Choose at least one product category');
      return;
    }
    setStep(step + 1);
  };

  return (
    <Card className="p-5 sm:p-8">
      <ol className="mb-6 grid grid-cols-4 gap-2">
        {STEPS.map((label, i) => (
          <li key={label}>
            <div className={cn('h-1.5 rounded-full', i <= step ? 'bg-primary' : 'bg-muted')} />
            <p
              className={cn(
                'mt-1.5 text-xs',
                i === step ? 'font-semibold' : 'text-muted-foreground',
              )}
            >
              {label}
            </p>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) return;
          const { yearsInBusiness, ...values } = formValues(e.currentTarget);
          send.mutate({
            path: '/sellers/apply',
            body: {
              ...values,
              yearsInBusiness: Number(yearsInBusiness),
              productCategories: new FormData(e.currentTarget).getAll('productCategories'),
            },
            success: 'Application submitted',
          });
        }}
      >
        <div data-step="0" className={panel(0)}>
          <Field label="Business name">
            <Input name="businessName" required minLength={2} defaultValue={v('businessName')} />
          </Field>
          <Field label="Owner's full name">
            <Input name="ownerName" required minLength={2} defaultValue={v('ownerName')} />
          </Field>
          <Field label="Business type">
            <NativeSelect
              name="businessType"
              required
              defaultValue={v('businessType') || 'SOLE_PROPRIETORSHIP'}
            >
              <option value="SOLE_PROPRIETORSHIP">Sole proprietorship</option>
              <option value="PARTNERSHIP">Partnership</option>
              <option value="LIMITED_COMPANY">Limited company</option>
              <option value="INDIVIDUAL">Individual</option>
            </NativeSelect>
          </Field>
          <Field label="Years in business">
            <Input
              name="yearsInBusiness"
              type="number"
              min={0}
              max={100}
              required
              defaultValue={v('yearsInBusiness')}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="About your business" hint="At least 30 characters">
              <Textarea
                name="description"
                required
                minLength={30}
                rows={4}
                defaultValue={v('description')}
              />
            </Field>
          </div>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-medium">What will you sell?</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <label
                  key={c}
                  className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-sm has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input
                    type="checkbox"
                    name="productCategories"
                    value={c}
                    defaultChecked={previous?.productCategories?.includes(c)}
                    className="sr-only"
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div data-step="1" className={panel(1)}>
          <Field label="Business phone">
            <Input
              name="phone"
              required
              pattern="01[3-9][0-9]{8}"
              title="01XXXXXXXXX"
              defaultValue={v('phone')}
            />
          </Field>
          <Field label="Business email">
            <Input name="email" type="email" required defaultValue={v('email')} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Address">
              <Textarea
                name="address"
                required
                minLength={5}
                rows={2}
                defaultValue={v('address')}
              />
            </Field>
          </div>
          <Field label="District">
            <Input name="district" required minLength={2} defaultValue={v('district')} />
          </Field>
          <Field label="Postal code">
            <Input
              name="postalCode"
              required
              pattern="[0-9]{4}"
              title="4 digits"
              defaultValue={v('postalCode')}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Website (optional)">
              <Input name="website" type="url" placeholder="https://" defaultValue={v('website')} />
            </Field>
          </div>
        </div>
        <div data-step="2" className={panel(2)}>
          <Field label="NID number" hint="10, 13 or 17 digits">
            <Input
              name="nidNumber"
              required
              pattern="[0-9]{10}|[0-9]{13}|[0-9]{17}"
              defaultValue={v('nidNumber')}
            />
          </Field>
          <FileField name="nidDocumentUrl" label="NID copy" initial={previous?.nidDocumentUrl} />
          <Field label="Trade licence number">
            <Input
              name="tradeLicenseNo"
              required
              minLength={3}
              defaultValue={v('tradeLicenseNo')}
            />
          </Field>
          <FileField
            name="tradeLicenseDocUrl"
            label="Trade licence copy"
            initial={previous?.tradeLicenseDocUrl}
          />
          <Field label="TIN (optional)">
            <Input name="tinNumber" defaultValue={v('tinNumber')} />
          </Field>
          <FileField name="logoUrl" label="Store logo" initial={previous?.logoUrl} />
        </div>
        <div data-step="3" className={panel(3)}>
          <Field label="bKash number (optional)">
            <Input
              name="bkashNumber"
              pattern="01[3-9][0-9]{8}"
              title="01XXXXXXXXX"
              defaultValue={v('bkashNumber')}
            />
          </Field>
          <Field label="Bank name (optional)">
            <Input name="bankName" defaultValue={v('bankName')} />
          </Field>
          <Field label="Account name">
            <Input name="bankAccountName" defaultValue={v('bankAccountName')} />
          </Field>
          <Field label="Account number">
            <Input
              name="bankAccountNumber"
              pattern="[0-9]{8,20}"
              title="8 to 20 digits"
              defaultValue={v('bankAccountNumber')}
            />
          </Field>
          <Field label="Branch">
            <Input name="bankBranch" defaultValue={v('bankBranch')} />
          </Field>
        </div>
        <div className="mt-6 flex justify-between gap-2">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Back
          </Button>
          {/* distinct keys: otherwise the same DOM button turns into "submit" mid-click */}
          {step < STEPS.length - 1 ? (
            <Button key="next" onClick={(e) => next(e.currentTarget)}>
              Continue
            </Button>
          ) : (
            <Button key="send" type="submit" disabled={send.isPending}>
              {send.isPending && <Loader2 className="animate-spin" />}Submit application
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}

export default function BecomeSeller() {
  const { data, isPending } = useData('/sellers/application');
  return (
    <>
      <PageHeader
        title="Become a vendor"
        description="An administrator reviews every application before a store can sell."
      />
      {isPending ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : data && data.status !== 'REJECTED' ? (
        <Card className="space-y-3 p-10 text-center">
          <Clock className="mx-auto size-12 text-highlight" />
          <h2 className="text-xl font-bold">
            {data.status === 'PENDING'
              ? 'Application under review'
              : `Application ${data.status.toLowerCase()}`}
          </h2>
          <p className="text-sm text-muted-foreground">
            {data.status === 'PENDING'
              ? `We received the application for ${data.businessName}. You will get vendor access once it is approved.`
              : (data.rejectionReason ?? 'Please contact support.')}
          </p>
        </Card>
      ) : (
        <>
          {data?.status === 'REJECTED' && (
            <Card className="flex gap-3 border-destructive/40 p-4 text-sm">
              <XCircle className="size-5 shrink-0 text-destructive" />
              <p>
                <b>Your application was rejected:</b> {data.rejectionReason}. Correct it and submit
                again.
              </p>
            </Card>
          )}
          <ApplicationForm previous={data ?? undefined} />
        </>
      )}
    </>
  );
}
