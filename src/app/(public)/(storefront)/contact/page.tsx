import { Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/site/page-hero';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <PageHero eyebrow="Contact" title="We are here to help">
        Questions about an order or selling on ZappMart? Reach us below.
      </PageHero>
      <div className="grid gap-4 md:grid-cols-3">
        {(
          [
            [Mail, 'Email', 'support@example.com'],
            [Phone, 'Phone', '01700-000000'],
            [MapPin, 'Address', 'Dhaka, Bangladesh'],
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
