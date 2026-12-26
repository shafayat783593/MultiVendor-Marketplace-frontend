import { BadgeCheck, PackageCheck, Store } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="About us" title="One checkout, many independent sellers">
        ZappMart is a marketplace where approved vendors list their products and you buy from all of
        them together.
      </PageHero>
      <div className="grid gap-4 md:grid-cols-3">
        {(
          [
            [
              BadgeCheck,
              'Reviewed sellers',
              'Every application is checked by an administrator before a store can sell.',
            ],
            [
              PackageCheck,
              'Clear tracking',
              'Each seller ships separately, and you can follow each parcel.',
            ],
            [
              Store,
              'Room to grow',
              'Vendors manage products, stock, suppliers and orders from one dashboard.',
            ],
          ] as const
        ).map(([Icon, title, text]) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="mb-3 size-7 text-primary" />
              <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{text}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
