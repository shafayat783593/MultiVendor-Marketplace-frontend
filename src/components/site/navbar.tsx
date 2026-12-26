'use client';

import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  Store,
  User as UserIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, SheetContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetMe, useLogout } from '@/hooks/auth.hook';
import { useWishlist } from '@/hooks/useWishlist';
import { useData } from '@/lib/api';
import { dashboardForRole } from '@/lib/roleGuard';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

const LINKS = [
  ['Home', '/'],
  ['Shop', '/shop'],
  ['Vendors', '/vendors'],
  ['About', '/about'],
  ['Services', '/services'],
  ['Contact', '/contact'],
] as const;

function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-highlight px-1 text-[10px] font-bold text-[#231703]">
      {n > 99 ? '99+' : n}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: user, isPending } = useGetMe();
  const logout = useLogout();
  const wishlist = useWishlist();
  const customer = user?.role === 'CUSTOMER';
  const cart = useData<{ items: { quantity: number }[] }>('/cart', undefined, customer);
  const cartCount = customer ? (cart.data?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0) : 0;

  const search = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const searchForm = (
    <form onSubmit={search} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        name="q"
        aria-label="Search products"
        placeholder="Search sneakers, sarees, headphones..."
        className="h-11 rounded-full pl-10"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-lg">
      <div className="hidden bg-primary text-primary-foreground md:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-6 text-xs">
          <p>Cash on delivery, bKash and SSLCommerz accepted</p>
          <div className="flex gap-5">
            <Link href="/customer/orders" className="hover:underline">
              Track order
            </Link>
            <Link
              href={user?.role === 'VENDOR' ? '/vendor' : '/customer/become-seller'}
              className="hover:underline"
            >
              {user?.role === 'VENDOR' ? 'Vendor hub' : 'Sell on ZappMart'}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </DialogTrigger>
          <SheetContent side="left" title="Menu" className="gap-5 p-5">
            <Logo />
            {searchForm}
            <nav className="grid gap-1">
              {LINKS.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                    pathname === href ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto grid gap-2">
              {user ? (
                <>
                  <Button asChild variant="outline">
                    <Link href={dashboardForRole(user.role)} onClick={() => setOpen(false)}>
                      <LayoutDashboard />
                      Dashboard
                    </Link>
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={logout.isPending}
                    onClick={() => logout.mutate()}
                  >
                    <LogOut />
                    Log out
                  </Button>
                </>
              ) : (
                <Button asChild>
                  <Link href="/login">Sign in</Link>
                </Button>
              )}
            </div>
          </SheetContent>
        </Dialog>

        <Logo />
        <div className="mx-auto hidden w-full max-w-xl md:block">{searchForm}</div>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" className="relative hidden sm:inline-flex">
            <Link href="/customer/wishlist" aria-label="Wishlist">
              <Heart />
              <Count n={wishlist.ids.length} />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link href="/customer/cart" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag />
              <Count n={cartCount} />
            </Link>
          </Button>

          {isPending ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="ml-1 grid size-9 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Account menu"
                >
                  {user.fullName.charAt(0).toUpperCase()}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold">{user.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardForRole(user.role)}>
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  {customer && (
                    <DropdownMenuItem asChild>
                      <Link href="/customer/profile">
                        <UserIcon className="size-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {customer && (
                    <DropdownMenuItem asChild>
                      <Link href="/customer/become-seller">
                        <Store className="size-4" />
                        Become a vendor
                      </Link>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="outline"
                size="sm"
                className="ml-1 hidden sm:inline-flex"
                disabled={logout.isPending}
                onClick={() => logout.mutate()}
              >
                <LogOut />
                Log out
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden"
                aria-label="Log out"
                disabled={logout.isPending}
                onClick={() => logout.mutate()}
              >
                <LogOut />
              </Button>
            </>
          ) : (
            <Button asChild size="sm" className="ml-1">
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>

      <nav
        aria-label="Main"
        className="mx-auto hidden h-11 max-w-7xl items-center gap-1 px-4 lg:flex"
      >
        {LINKS.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
