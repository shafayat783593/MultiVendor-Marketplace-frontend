'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { useData } from '@/lib/api';
import { DEFAULT_HERO } from './default-hero';
import { SneakerHero } from './sneaker-hero';
import type { HeroConfig } from './types';

/** Loads the hero saved by the admin, or the built-in one when nothing is saved yet. */
export function HomeHero() {
  const { data, isPending } = useData<HeroConfig | null>('/storefront/hero');
  if (isPending) return <Skeleton className="h-[calc(100svh-141px)] min-h-[520px] rounded-none" />;
  const config = data ?? DEFAULT_HERO;
  return config.enabled ? <SneakerHero config={config} /> : null;
}
