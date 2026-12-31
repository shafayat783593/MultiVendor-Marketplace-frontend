'use client';

import { Heart, Home, Layout, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMarketStore } from '@/hooks/useMarketStore';
import { cn } from '@/lib/utils';

interface BottomNavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  activeIcon?: React.ElementType;
}

const ITEMS: BottomNavItem[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/shop', label: 'Departments', icon: Layout },
  {
    href: '/customer/cart',
    label: 'Cart',
    icon: ShoppingCart,
  },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account', label: 'Account', icon: User },
];

interface MobileBottomNavProps {
  className?: string;
}

export function MobileBottomNav({ className }: MobileBottomNavProps) {
  const pathname = usePathname();
  const { cartCount } = useMarketStore();

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around gap-1 border-t-2 border-border bg-background/95 px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-md supports-[backdrop-blur]:bg-background/90 md:hidden',
        className
      )}
      aria-label="Bottom navigation"
    >
      {ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.label === 'Home' && pathname === '/');
        const Icon = (isActive ? item.activeIcon : undefined) ?? item.icon;
        return (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 rounded-md p-1.5 text-xs transition-colors',
              isActive
                ? 'bg-accent text-accent-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/10'
            )}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon
              className={cn('h-5 w-5', isActive && 'text-accent-foreground')}
              aria-hidden="true"
            />
            {item.label === 'Cart' && cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-background bg-destructive px-1 text-[10px] text-destructive-foreground font-bold">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
            <span className={cn('leading-none', isActive && 'font-medium')}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
