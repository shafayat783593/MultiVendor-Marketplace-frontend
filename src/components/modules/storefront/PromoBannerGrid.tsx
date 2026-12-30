'use client';

import { ArrowRight } from 'lucide-react';

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  color: string;
  image: string;
}

const BANNERS: PromoBanner[] = [
  {
    id: '1',
    title: 'Mobile Accessories',
    subtitle: 'Cases, chargers and screen protectors.',
    href: '/shop?category=accessories',
    color: 'from-blue-50/50 to-indigo-50/50',
    image: 'https://images.unsplash.com/photo-1556656792-872ebd4c1285?w=600&q=80',
  },
  {
    id: '2',
    title: 'Smart Home',
    subtitle: 'Automate your home with smart devices.',
    href: '/shop?category=smart-home',
    color: 'from-emerald-50/50 to-teal-50/50',
    image: 'https://images.unsplash.com/photo-1557813263-f9a94501a9e3?w=600&q=80',
  },
  {
    id: '3',
    title: 'Gaming Gear',
    subtitle: 'Consoles, controllers and accessories.',
    href: '/shop?category=gaming',
    color: 'from-purple-50/50 to-fuchsia-50/50',
    image: 'https://images.unsplash.com/photo-1606173522888-5e785c213e7c?w=600&q=80',
  },
  {
    id: '4',
    title: 'Photography',
    subtitle: 'Cameras, lenses and tripods.',
    href: '/shop?category=cameras',
    color: 'from-amber-50/50 to-orange-50/50',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b2440326?w=600&q=80',
  },
];

interface PromoBannerGridProps {
  className?: string;
}

export function PromoBannerGrid({ className }: PromoBannerGridProps) {
  return (
    <section
      className={['py-14', className].filter(Boolean).join(' ')}
      aria-label="Promotional banners"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 border-b-2 border-border pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Save Big</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Shop by Collection
            </h2>
          </div>
          <div className="hidden h-1 w-24 rounded-full bg-primary sm:block" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BANNERS.map((banner) => (
            <a
              key={banner.id}
              href={banner.href}
              className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl border-2 border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <img
                src={banner.image}
                alt={banner.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
              <div className="relative">
                <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white ring-1 ring-white/25 backdrop-blur-sm">
                  Collection
                </span>
                <h3 className="mt-3 text-xl font-extrabold tracking-tight text-white">
                  {banner.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-white/80 line-clamp-2">
                  {banner.subtitle}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-colors group-hover:bg-primary/90">
                  Shop Collection{' '}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
