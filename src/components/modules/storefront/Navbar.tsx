'use client';

import { ChevronRight, PanelLeft, ShoppingBag, Truck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCategories } from '@/api/catalog.api';
import type { Category } from '@/api/types/catalog';
import { cn } from '@/lib/utils';

interface NavbarProps {
  className?: string;
}

const DEPARTMENTS = [
  { label: 'Mobiles & Tablets', href: '/category/mobiles' },
  { label: 'Laptops & Computers', href: '/category/laptops' },
  { label: 'Cameras & Photography', href: '/category/cameras' },
  { label: 'Audio & Headphones', href: '/category/audio' },
  { label: 'Gaming & Consoles', href: '/category/gaming' },
  { label: 'Smart Wearables', href: '/category/wearables' },
  { label: 'Home Appliances', href: '/category/appliances' },
  { label: 'Accessories', href: '/category/accessories' },
];

export function Navbar({ className }: NavbarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [allDepartmentsOpen, setAllDepartmentsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCategories({ limit: 50 })
      .then((data) => {
        if (!cancelled) {
          setCategories(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <nav className={cn('border-b border-border bg-card', className)} aria-label="Main navigation">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setAllDepartmentsOpen((p) => !p)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              aria-expanded={allDepartmentsOpen}
              aria-haspopup="menu"
            >
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">All Departments</span>
              <ChevronRight
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  allDepartmentsOpen && 'rotate-90'
                )}
              />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1">
            {[
              { label: 'Home', href: '/' },
              { label: 'Shop', href: '/shop' },
              { label: 'Vendors', href: '/vendors' },
              { label: 'Vendors', href: '/vendors' },
              { label: 'About', href: '/about' },
              { label: 'Services', href: '/services' },
              { label: 'Contact', href: '/contact' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-[13px] font-bold text-foreground/75 transition-colors hover:bg-accent hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Truck className="h-4 w-4 text-primary" />
            <span>Free delivery on orders over ৳5000</span>
          </div>
        </div>
      </div>

      {allDepartmentsOpen && (
        <div
          className="fixed inset-0 z-50"
          aria-hidden="true"
          onClick={() => setAllDepartmentsOpen(false)}
        />
      )}
      {allDepartmentsOpen && (
        <SheetDepartmentPanel
          open={allDepartmentsOpen}
          onClose={() => setAllDepartmentsOpen(false)}
          categories={categories}
          loading={loading}
        />
      )}
    </nav>
  );
}

interface SheetDepartmentPanelProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  loading: boolean;
}

function SheetDepartmentPanel({ open, onClose, categories, loading }: SheetDepartmentPanelProps) {
  return (
    <div
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-full max-w-[360px] bg-card shadow-2xl',
        open ? 'translate-x-0' : '-translate-x-full',
        'transition-transform duration-300 ease-in-out'
      )}
    >
      <div className="relative flex h-full w-full flex-col border-r-2 border-border bg-card">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#1f237a] via-primary to-[#6a6fe0] px-5 py-4 text-primary-foreground">
          <div className="flex items-center gap-2.5">
            <PanelLeft className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-extrabold tracking-tight">All Departments</h2>
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Close departments"
          >
            <XIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {(categories.length > 0 ? categories : []).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={onClose}
                  className="group flex items-center justify-between rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-foreground/85 transition-colors hover:border-primary/20 hover:bg-primary/6 hover:text-primary"
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
              {categories.length === 0 && (
                <div className="px-4 py-3 text-sm font-medium text-muted-foreground">
                  No categories available
                </div>
              )}
              <div className="my-2 border-t border-border" />
              {DEPARTMENTS.map((dept) => (
                <Link
                  key={dept.label}
                  href={dept.href}
                  onClick={onClose}
                  className="group flex items-center justify-between rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-foreground/85 transition-colors hover:border-primary/20 hover:bg-primary/6 hover:text-primary"
                >
                  <span>{dept.label}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="border-t-2 border-border p-4">
          <a
            href="/shop"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            Browse All Products <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-5 w-5', className)}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
        clipRule="evenodd"
      />
    </svg>
  );
}
