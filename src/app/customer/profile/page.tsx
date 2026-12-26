'use client';

import { LogOut } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/widgets';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGetMe, useLogout } from '@/hooks/auth.hook';

export default function Profile() {
  const { data: user } = useGetMe();
  const logout = useLogout();
  return (
    <>
      <PageHeader title="Profile" />
      <Card className="max-w-lg p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {user?.fullName.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold">{user?.fullName}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
            <Badge tone="brand">{user?.role}</Badge>
          </div>
        </div>
        <Button
          variant="destructive"
          className="mt-6 w-full"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut />
          Log out
        </Button>
      </Card>
    </>
  );
}
