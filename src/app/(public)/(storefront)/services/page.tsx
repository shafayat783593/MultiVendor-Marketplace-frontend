import { BarChart3, CreditCard, RotateCcw, Truck } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="Services" title="What you get on ZappMart">
        For shoppers and for sellers.
      </PageHero>
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            [
              CreditCard,
              'Flexible payment',
              'Cash on delivery, bKash or SSLCommerz. A failed payment can be retried within 30 minutes.',
            ],
            [
              Truck,
              'Multi-seller delivery',
              'One order can include several sellers, each with its own status and tracking.',
            ],
            [RotateCcw, 'Returns', 'Request a return within 7 days of delivery.'],
            [
              BarChart3,
              'Seller tools',
              'Products, inventory, suppliers, shipments and sales analytics.',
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
