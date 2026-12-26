'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Heart,
  Store,
  Users,
  BadgeCheck,
  BarChart3,
  Settings,
  LogOut,
  Truck,
  Receipt,
  Warehouse,
  Home,
  FolderTree,
} from 'lucide-react';
import { toast } from 'sonner';
import { logout } from '@/api/auth.api';
import { getApiErrorMessage } from '@/lib/apiClient';
import { ME_QUERY_KEY } from '@/hooks/auth.hook';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/index';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Separate menu sets per role (UMS reference pattern). */
const NAV: Record<string, NavGroup[]> = {
  CUSTOMER: [
    {
      title: 'Shopping',
      items: [
        { label: 'Overview', href: '/customer', icon: LayoutDashboard },
        { label: 'My Orders', href: '/customer/orders', icon: Receipt },
        { label: 'Cart', href: '/customer/cart', icon: ShoppingCart },
        { label: 'Wishlist', href: '/customer/wishlist', icon: Heart },
        { label: 'Track Order', href: '/customer/track', icon: Truck },
      ],
    },
    {
      title: 'Account',
      items: [
        { label: 'Profile', href: '/customer/profile', icon: Settings },
      ],
    },
  ],
  VENDOR: [
    {
      title: 'Vendor',
      items: [
        { label: 'Overview', href: '/vendor', icon: LayoutDashboard },
        { label: 'Products', href: '/vendor/products', icon: Package },
        { label: 'Orders', href: '/vendor/orders', icon: Receipt },
        { label: 'Inventory', href: '/vendor/inventory', icon: Warehouse },
        { label: 'Suppliers', href: '/vendor/suppliers', icon: Users },
        { label: 'Shipments', href: '/vendor/shipments', icon: Truck },
        { label: 'Returns', href: '/vendor/returns', icon: Package },
        { label: 'Analytics', href: '/vendor/analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'Store',
      items: [
        { label: 'My Profile', href: '/vendor/profile', icon: Settings },
        { label: 'Public Store', href: '/vendors', icon: Store },
      ],
    },
  ],
  ADMIN: [
    {
      title: 'Administration',
      items: [
        { label: 'Overview', href: '/admin', icon: LayoutDashboard },
        { label: 'Vendors', href: '/admin/vendors', icon: BadgeCheck },
        { label: 'Customers', href: '/admin/customers', icon: Users },
        { label: 'Products', href: '/admin/products', icon: Package },
        { label: 'Orders', href: '/admin/orders', icon: Receipt },
        { label: 'Returns', href: '/admin/returns', icon: Truck },
        { label: 'Categories', href: '/admin/categories', icon: FolderTree },
        { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        { label: 'Settings', href: '/admin/settings', icon: Settings },
      ],
    },
  ],
};

/** SUPER_ADMIN sees the full admin set. */
NAV.SUPER_ADMIN = NAV.ADMIN;

const ROLE_META: Record<string, { label: string; scope: string }> = {
  CUSTOMER: { label: 'Customer portal', scope: 'Shopping account' },
  VENDOR: { label: 'Vendor hub', scope: 'Sell your products' },
  ADMIN: { label: 'Administration', scope: 'Marketplace operations' },
  SUPER_ADMIN: { label: 'Super admin', scope: 'Full access' },
};

function isActive(pathname: string, href: string) {
  if (href === '#') return false;
  if (pathname === href) return true;
  return href !== '/' && pathname.startsWith(`${href}/`);
}

interface SidebarProps {
  role: string;
  className?: string;
}

export function Sidebar({ role, className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const groups = NAV[role as UserRole] ?? NAV.CUSTOMER;
  const meta = ROLE_META[role as UserRole] ?? ROLE_META.CUSTOMER;

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out successfully');
    } catch (error) {
      // Clear the local session even if the server call fails.
      toast.info(getApiErrorMessage(error, 'Signed out locally'));
    } finally {
      queryClient.clear();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
      router.replace('/login');
    }
  };

  return (
    <aside
      className={cn(
        'flex h-full w-64 shrink-0 flex-col border-r border-border bg-card',
        className,
      )}
    >
      {/* Brand */}
      <Link
        href="/"
        className="flex items-center gap-2.5 px-4 py-4 transition-colors hover:bg-accent/40"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent font-bold text-accent-foreground">
          SE
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-[14px] font-semibold tracking-tight text-foreground">
            ZappMart Electronics
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            {meta.scope}
          </span>
        </span>
      </Link>

      {/* Role badge */}
      <div className="px-4 pb-3">
        <span className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground capitalize">
          {meta.label}
        </span>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {groups.map((group) => (
          <div key={group.title} className="py-1.5">
            <p className="px-2.5 pb-1.5 text-[11px] font-medium tracking-normal text-muted-foreground">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors',
                        active
                          ? 'bg-accent font-medium text-accent-foreground'
                          : 'text-muted-foreground hover:bg-accent/40 hover:text-foreground',
                      )}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent"
                          aria-hidden
                        />
                      )}
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer: back to store + logout */}
      <div className="border-t border-border p-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
        >
          <Home className="size-4" aria-hidden />
          Back to store
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" aria-hidden />
          Log out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
