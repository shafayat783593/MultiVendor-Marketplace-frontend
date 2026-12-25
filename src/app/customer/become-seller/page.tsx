'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

export default function Page() {
  const current = { data: undefined as { data: Record<string, string> } | undefined, isLoading: false };
  const save = useMutation({
    mutationFn: (body: object) => apiFetch('/api/v1/sellers/apply', { method: 'POST', body }),
    onSuccess: () => toast.success('Application sent for review'),
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });
  if (current.isLoading) return <p>Loading…</p>;
  return (
    <form
      className="max-w-xl space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== '')));
      }}
    >
      <h1 className="text-2xl font-bold">Become a seller</h1>
      {[['businessName', 'Business name'], ['tradeLicenseNo', 'Trade license (optional)'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address']].map(([name, label]) => (
        <label key={name} className="block text-sm">
          {label}
          <input name={name} required={name !== 'tradeLicenseNo'} defaultValue={current.data?.data?.[name] ?? ''} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2" />
        </label>
      ))}
      <button type="submit" disabled={save.isPending} className="rounded-lg bg-primary px-5 py-2 font-semibold text-primary-foreground">Save</button>
    </form>
  );
}
