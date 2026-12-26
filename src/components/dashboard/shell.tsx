'use client';

import {
  BarChart3,
  Boxes,
  ClipboardList,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Package,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  Truck,
  User,
  Users,
  Warehouse,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/site/logo';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, SheetContent } from '@/components/ui/dialog';
import { useGetMe, useLogout } from '@/hooks/auth.hook';
import { cn } from '@/lib/utils';

type Item = [string, string, LucideIcon];

const NAV: Record<'customer' | 'vendor' | 'admin', Item[]> = {
  customer: [
    ['Overview', '/customer', LayoutDashboard],
    ['My orders', '/customer/orders', ClipboardList],
    ['Cart', '/customer/cart', ShoppingBag],
    ['Wishlist', '/customer/wishlist', Heart],
    ['Profile', '/customer/profile', User],
    ['Become a vendor', '/customer/become-seller', Store],
  ],
  vendor: [
    ['Overview', '/vendor', LayoutDashboard],
    ['Products', '/vendor/products', Package],
    ['Orders', '/vendor/orders', ClipboardList],
    ['Inventory', '/vendor/inventory', Boxes],
    ['Suppliers', '/vendor/suppliers', Warehouse],
    ['Shipments', '/vendor/shipments', Truck],
    ['Returns', '/vendor/returns', RotateCcw],
    ['Analytics', '/vendor/analytics', BarChart3],
    ['Store profile', '/vendor/profile', Store],
  ],
  admin: [
    ['Overview', '/admin', LayoutDashboard],
    ['Vendors', '/admin/vendors', Store],
    ['Customers', '/admin/customers', Users],
    ['Products', '/admin/products', Package],
    ['Orders', '/admin/orders', ClipboardList],
    ['Returns', '/admin/returns', RotateCcw],
    ['Categories', '/admin/categories', Tags],
    ['Home hero', '/admin/hero', Sparkles],
    ['Analytics', '/admin/analytics', BarChart3],
    ['Admins', '/admin/settings', Settings],
  ],
};

export function DashboardShell({
  area,
  children,
}: {
  area: keyof typeof NAV;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: user } = useGetMe();
  const logout = useLogout();
  const items = NAV[area].filter(
    ([, href]) => href !== '/admin/settings' || user?.role === 'SUPER_ADMIN',
  );
  const current = items.find(([, href]) => href === pathname)?.[0] ?? 'Dashboard';

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-4">
      <Logo />
      <nav aria-label="Dashboard" className="grid gap-1 overflow-y-auto">
        {items.map(([label, href, Icon]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={pathname === href ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto grid gap-2 border-t border-border pt-4">
        <div className="px-1">
          <p className="truncate text-sm font-semibold">{user?.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
          <LogOut />
          Log out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-svh border-r border-border bg-card lg:block">
        {sidebar}
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur-lg sm:px-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-ml-2 lg:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </DialogTrigger>
            <SheetContent side="left" title="Menu">
              {sidebar}
            </SheetContent>
          </Dialog>
          <p className="truncate font-semibold">{current}</p>
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">
                <Home />
                <span className="hidden sm:inline">Store</span>
              </Link>
            </Button>
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Log out"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut />
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
