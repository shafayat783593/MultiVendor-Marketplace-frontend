'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

export default function Page() {
  const current = useQuery({ queryKey: ['seller'], queryFn: () => apiFetch<{ data: Record<string, string> }>('/api/v1/sellers/my-profile') });
  const save = useMutation({
    mutationFn: (body: object) => apiFetch('/api/v1/sellers/my-profile', { method: 'PATCH', body }),
    onSuccess: () => toast.success('Profile saved'),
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
      <h1 className="text-2xl font-bold">Seller profile</h1>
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
