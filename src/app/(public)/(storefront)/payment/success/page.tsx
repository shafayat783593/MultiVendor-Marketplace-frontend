import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function PaymentSuccess() {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <Card className="space-y-4 p-8 text-center">
        <CheckCircle2 className="mx-auto size-14 text-success" />
        <h1 className="text-2xl font-bold">Payment received</h1>
        <p className="text-sm text-muted-foreground">The sellers can now confirm your order.</p>
        <Button asChild>
          <Link href="/customer/orders">View my orders</Link>
        </Button>
      </Card>
    </div>
  );
}
