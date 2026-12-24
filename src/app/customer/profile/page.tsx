'use client';

import { useGetMe } from '@/hooks/auth.hook';

export default function CustomerProfilePage() {
  const { data: user, isLoading } = useGetMe();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Your account information.</p>
      </div>
      <div className="max-w-2xl rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
        {isLoading ? (
          <p className="text-muted-foreground">Loading profile...</p>
        ) : !user ? (
          <p className="text-muted-foreground">No profile found.</p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
                {(user.fullName?.trim()?.charAt(0) || 'U').toUpperCase()}
              </div>
              <div>
                <p className="text-xl font-extrabold text-foreground">{user.fullName}</p>
                <p className="text-sm font-medium text-muted-foreground capitalize">{String(user.role || '').toLowerCase()}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Email" value={user.email} />
              <Info label="Phone" value={user.phone || '-'} />
              <Info label="Role" value={user.role} />
              <Info label="Status" value={(user as any).status || 'ACTIVE'} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
