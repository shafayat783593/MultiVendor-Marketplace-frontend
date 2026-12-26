'use client';

import { Button } from '@/components/ui/button';
import { useChange, useData } from '@/lib/api';

/** Sends the customer to the gateway for an existing order (first try or retry). */
export function usePay() {
  return useChange((data) => window.location.assign(data.url));
}

export function PayButtons({ orderId }: { orderId: string }) {
  const methods = useData('/gateway/methods');
  const pay = usePay();
  const start = (provider: string) =>
    pay.mutate({ path: `/gateway/init/${orderId}`, body: { provider } });
  return (
    <>
      {methods.data?.bkash && (
        <Button size="sm" disabled={pay.isPending} onClick={() => start('BKASH')}>
          Pay with bKash
        </Button>
      )}
      {methods.data?.sslcommerz && (
        <Button
          size="sm"
          variant="secondary"
          disabled={pay.isPending}
          onClick={() => start('SSLCOMMERZ')}
        >
          Pay with card / SSLCommerz
        </Button>
      )}
    </>
  );
}
