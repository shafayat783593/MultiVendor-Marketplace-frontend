'use client';

import { RefreshCw as CompareIcon, Heart, Menu, Search, ShoppingCart, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useGetMe } from '@/hooks/auth.hook';
import { useMarketStore } from '@/hooks/useMarketStore';
import { dashboardForRole } from '@/lib/roleGuard';
import { cn } from '@/lib/utils';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { cartCount } = useMarketStore();
  const { data: me } = useGetMe();
  const isLoggedIn = Boolean(me);
  const user = me ? { name: me.fullName } : null;
  const profileHref = dashboardForRole(me?.role);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') ?? '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.replace(`/?search=${encodeURIComponent(searchQuery.trim())}`, {
      scroll: false,
    });
  };

  const handleCart = () => {
    if (!isLoggedIn) {
      toast.error('Please log in to view your cart', {
        action: {
          label: 'Log in',
          onClick: () => router.push('/login'),
        },
      });
      return;
    }
    router.replace('/customer/cart');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b-2 border-border/80 bg-background/95 shadow-sm backdrop-blur-md supports-[backdrop-blur]:bg-background/90',
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              ZappMart<span className="text-primary">.</span>
            </span>
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-4">
            <form onSubmit={handleSearch} className="relative flex w-full items-center">
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 rounded-full border-2 border-primary/70 bg-card pl-5 pr-12 text-sm font-medium shadow-none focus-visible:border-primary focus-visible:ring-primary/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                aria-label="Search"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Compare products"
                  className="h-10 w-10 rounded-full border-2 border-border hover:border-primary hover:text-primary"
                >
                  <CompareIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span className="sr-only">Compare</span>
                </Button>
              </SheetTrigger>
              <SheetContent className="p-4">
                <h3 className="text-sm font-semibold mb-2">Compare</h3>
                <p className="text-xs text-muted-foreground">
                  Add products to compare them side by side.
                </p>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Wishlist"
                  className="h-10 w-10 rounded-full border-2 border-border hover:border-primary hover:text-primary"
                >
                  <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span className="sr-only">Wishlist</span>
                </Button>
              </SheetTrigger>
              <SheetContent className="p-4">
                <h3 className="text-sm font-semibold mb-2">Wishlist</h3>
                <p className="text-xs text-muted-foreground">Your saved favourites appear here.</p>
              </SheetContent>
            </Sheet>

            <Button
              onClick={handleCart}
              variant="outline"
              size="icon"
              className="relative h-10 w-10 rounded-full border-2 border-border hover:border-primary hover:text-primary"
              aria-label={`Cart (${cartCount} items)`}
            >
              <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Button>

            {isLoggedIn && user ? (
              <Link
                href={profileHref}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground shadow-sm ring-2 ring-primary/20 transition-transform hover:scale-105"
                aria-label={`Profile: ${user.name}`}
                title={user.name}
              >
                {(user.name?.trim()?.charAt(0) || 'U').toUpperCase()}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-border text-foreground hover:border-primary hover:text-primary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent className="lg:hidden w-[280px]">
          <div className="p-4">
            <div className="flex items-center justify-between mb-6">
              <span className="font-semibold text-foreground">Menu</span>
              <SheetTrigger asChild>
                <button
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
            </div>
            <nav className="space-y-2">
              {[
                { label: 'Home', href: '/' },
                { label: 'Shop', href: '/shop' },
                { label: 'Vendors', href: '/vendors' },
                { label: 'About', href: '/about' },
                { label: 'Services', href: '/services' },
                { label: 'Contact', href: '/contact' },
                { label: 'Track Order', href: '/customer/orders' },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'block rounded-lg px-3 py-2 text-sm font-semibold',
                    pathname === item.href
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                  )}
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-3">
                {isLoggedIn && user ? (
                  <Link
                    href={profileHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border-2 border-border px-3 py-3"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
                      {(user.name?.trim()?.charAt(0) || 'U').toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-foreground">{user.name}</span>
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </nav>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
