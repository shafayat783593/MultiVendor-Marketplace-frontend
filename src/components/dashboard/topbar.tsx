'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Home, LogOut, Menu, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { logout } from '@/api/auth.api';
import { ME_QUERY_KEY, useGetMe } from '@/hooks/auth.hook';
import { getApiErrorMessage } from '@/lib/apiClient';

const LABELS: Record<string, string> = {
  admin: 'Administration',
  vendor: 'Vendor hub',
  customer: 'Customer portal',
  dashboard: 'Overview',
  products: 'Products',
  orders: 'Orders',
  inventory: 'Inventory',
  analytics: 'Analytics',
  categories: 'Categories',
  customers: 'Customers',
  vendors: 'Vendors',
  settings: 'Settings',
  profile: 'Profile',
  wishlist: 'Wishlist',
  cart: 'Cart',
  track: 'Track order',
  login: 'Log in',
  register: 'Sign up',
};

function labelFor(segment: string) {
  if (LABELS[segment]) return LABELS[segment];
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const trail = segments.slice(0, 3);

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
      <Link
        href="/"
        className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label="Public website"
      >
        <Home className="size-[15px]" aria-hidden />
      </Link>
      {trail.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === trail.length - 1;
        return (
          <span key={href} className="flex min-w-0 items-center gap-1.5">
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden />
            {isLast ? (
              <span className="truncate font-medium text-foreground">{labelFor(segment)}</span>
            ) : (
              <Link
                href={href}
                className="hidden truncate text-muted-foreground transition-colors hover:text-foreground sm:block"
              >
                {labelFor(segment)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

interface TopbarProps {
  onToggleSidebar?: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { resolvedTheme, setTheme } = useTheme();
  const { data: user } = useGetMe();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const userName = user?.fullName ?? 'User';
  const role = user?.role ?? 'CUSTOMER';

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.info(getApiErrorMessage(error, 'Signed out locally'));
    } finally {
      queryClient.clear();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
      router.replace('/login');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-[backdrop-blur]:bg-background/80 sm:px-4">
      <button
        onClick={onToggleSidebar}
        className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
        aria-label="Toggle sidebar"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>

      {/* Theme toggle */}
      <button
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label="Toggle theme"
      >
        {mounted && resolvedTheme === 'dark' ? (
          <Sun className="size-4" aria-hidden />
        ) : (
          <Moon className="size-4" aria-hidden />
        )}
      </button>

      {/* User chip */}
      <Link
        href={
          role === 'VENDOR'
            ? '/vendor/profile'
            : role === 'ADMIN' || role === 'SUPER_ADMIN'
              ? '/admin/settings'
              : '/customer/profile'
        }
        className="flex items-center gap-2 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-accent"
      >
        <span className="grid size-7 place-items-center rounded-md bg-accent text-[11px] font-semibold text-accent-foreground">
          {userName.slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden min-w-0 flex-col leading-tight sm:flex">
          <span className="max-w-32 truncate text-[12px] font-medium text-foreground">
            {userName}
          </span>
          <span className="text-[11px] text-muted-foreground capitalize">{role.toLowerCase()}</span>
        </span>
      </Link>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        aria-label="Log out"
        title="Log out"
      >
        <LogOut className="size-4" aria-hidden />
      </button>
    </header>
  );
}

export default Topbar;
