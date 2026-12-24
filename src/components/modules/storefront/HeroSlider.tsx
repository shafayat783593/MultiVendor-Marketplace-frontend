'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, ShieldCheck, Truck, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  discount: string;
  image: string;
  href: string;
}

const SLIDES: Slide[] = [
  {
    id: '1',
    title: 'Smartphone Festival',
    subtitle: 'Up to 40% off on latest flagships from top brands.',
    discount: 'Up to 40% OFF',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200&q=80',
    href: '/shop?category=mobiles',
  },
  {
    id: '2',
    title: 'Laptop Super Sale',
    subtitle: 'Gaming and workstation laptops with free delivery across Dhaka.',
    discount: 'Up to 35% OFF',
    image: 'https://images.unsplash.com/photo-1527566737760-b1ab89322738?w=1200&q=80',
    href: '/shop?category=laptops',
  },
  {
    id: '3',
    title: 'Audio & Wearables',
    subtitle: 'Headphones, earbuds and smartwatches at unbeatable prices.',
    discount: 'Up to 50% OFF',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80',
    href: '/shop?category=audio',
  },
];

interface HeroSliderProps {
  className?: string;
}

export function HeroSlider({ className }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setTimeout(next, 4000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, isPaused]);

  const slide = SLIDES[index];

  return (
    <section
      className={cn('relative overflow-hidden py-6 sm:py-8', className)}
      aria-label="Featured offers"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5 }}
          className="w-full"
        >
          <div className="relative min-h-[420px] overflow-hidden rounded-3xl border-2 border-border bg-card shadow-md sm:min-h-[480px]">
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f1338]/88 via-[#1f237a]/55 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />

            <div className="relative z-10 flex h-full min-h-[420px] items-end p-6 sm:min-h-[480px] sm:p-10 lg:p-12">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-primary-foreground shadow-sm ring-1 ring-white/15">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  {slide.discount}
                </span>
                <h2 className="mt-5 text-4xl font-black leading-[0.98] tracking-tight text-white sm:text-6xl lg:text-7xl">
                  {slide.title}
                </h2>
                <p className="mt-4 max-w-xl text-base font-semibold leading-relaxed text-white/82 sm:text-xl">
                  {slide.subtitle}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-full px-8 text-sm font-extrabold shadow-md sm:h-12"
                  >
                    <a href={slide.href} className="w-full justify-center">
                      Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 rounded-full border-2 border-white/35 bg-white/10 px-8 text-sm font-extrabold text-white backdrop-blur-sm hover:bg-white/15 hover:text-white sm:h-12"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                  >
                    <Play className="mr-2 h-4 w-4" aria-hidden="true" />
                    View Details
                  </Button>
                </div>
              </div>
            </div>

            <div className="absolute right-5 top-5 z-10 hidden flex-col gap-3 sm:flex lg:right-8 lg:top-8">
              <TrustBadge icon={<ShieldCheck className="h-4 w-4" />} label="Authentic Products" />
              <TrustBadge icon={<Truck className="h-4 w-4" />} label="Free Delivery" />
            </div>

            <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2 sm:bottom-8 sm:right-8">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-300',
                    i === index ? 'w-8 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70',
                  )}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TrustBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-black/25 px-4 py-2.5 text-sm font-bold text-white shadow-sm backdrop-blur-md">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white">
        {icon}
      </span>
      <span>{label}</span>
    </div>
  );
}
