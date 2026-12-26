import { XCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const REASONS: Record<string, string> = {
  cancelled: 'You cancelled the payment.',
  payment_failed: 'The gateway could not complete the payment.',
  validation_failed: 'We could not verify the payment with the gateway.',
};

export default async function PaymentFailed({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <Card className="space-y-4 p-8 text-center">
        <XCircle className="mx-auto size-14 text-destructive" />
        <h1 className="text-2xl font-bold">Payment not completed</h1>
        <p className="text-sm text-muted-foreground">
          {REASONS[reason ?? ''] ?? 'Something went wrong.'} You can retry from My orders within 30
          minutes of ordering.
        </p>
        <Button asChild>
          <Link href="/customer/orders">Retry payment</Link>
        </Button>
      </Card>
    </div>
  );
}
