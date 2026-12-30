'use client';

import { ChevronDown, Globe, MapPin, Truck } from 'lucide-react';
import { useState } from 'react';
import { useMarketStore } from '@/hooks/useMarketStore';
import { cn } from '@/lib/utils';

interface TopBarProps {
  className?: string;
}

export function TopBar({ className }: TopBarProps) {
  const { user, logout } = useMarketStore();
  const [langOpen, setLangOpen] = useState(false);

  const languages = [
    { code: 'EN', label: 'English' },
    { code: 'BN', label: 'বাংলা' },
  ];

  return (
    <div
      className={cn(
        'relative w-full bg-gradient-to-r from-[#1f237a] via-primary to-[#6a6fe0] text-white shadow-sm',
        className
      )}
    >
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/20" />
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-2 text-[11px] font-semibold sm:text-xs">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide backdrop-blur-sm">
            Deals
          </span>
          {user ? (
            <>
              <span className="text-white/95">Welcome, {user.name}</span>
              <button
                onClick={logout}
                className="ml-1 text-[11px] font-semibold text-white/85 underline underline-offset-2 hover:text-white"
                aria-label="Sign out"
              >
                Sign out
              </button>
            </>
          ) : (
            <span className="text-white/95">Welcome to ZappMart Electronics Store</span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold sm:gap-3 sm:text-xs">
          <a
            href="/store-locator"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Store Locator</span>
          </a>
          <span className="h-3.5 w-px bg-white/30" aria-hidden="true" />
          <a
            href="/customer/orders"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-white/90 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Track Order</span>
          </a>
          <span className="h-3.5 w-px bg-white/30" aria-hidden="true" />
          <div className="relative inline-block">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-white/90 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/40"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>EN</span>
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', langOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-28 rounded-lg border border-border bg-popover py-1 text-popover-foreground shadow-lg">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    className="flex w-full items-center px-3 py-2 text-left text-xs font-medium hover:bg-accent hover:text-accent-foreground"
                    onClick={() => setLangOpen(false)}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
