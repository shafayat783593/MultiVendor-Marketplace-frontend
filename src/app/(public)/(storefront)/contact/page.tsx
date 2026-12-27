'use client';

import { Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type SiteSettings, useData } from '@/lib/api';

export default function ContactPage() {
  const { data, isPending, isError } = useData<SiteSettings | null>('/storefront/settings');
  const cards = (
    [
      [Mail, 'Email', data?.supportEmail],
      [Phone, 'Phone', data?.supportPhone],
      [MapPin, 'Address', data?.address],
    ] as const
  ).filter(([, , text]) => text);
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="Contact" title="We are here to help">
        Questions about an order or selling on ZappMart? Reach us below.
      </PageHero>
      <div className="grid gap-4 md:grid-cols-3">
        {isPending && [1, 2, 3].map((n) => <Skeleton key={n} className="h-36" />)}
        {cards.map(([Icon, title, text]) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="mb-3 size-7 text-primary" />
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{text}</CardContent>
          </Card>
        ))}
      </div>
      {!isPending && !cards.length && (
        <p className="text-center text-sm text-muted-foreground">
          {isError
            ? 'Could not load contact details. Please refresh.'
            : 'Contact details will be added soon.'}
        </p>
      )}
    </div>
  );
}
