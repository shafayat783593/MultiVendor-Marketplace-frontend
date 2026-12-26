'use client';

import { Banknote, CreditCard, Loader2, Minus, Plus, Smartphone, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { usePay } from '@/components/dashboard/pay-buttons';
import { PageHeader } from '@/components/dashboard/widgets';
import { ProductImage } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, useChange, useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';

export default function Cart() {
  const router = useRouter();
  const cart = useData('/cart');
  const methods = useData('/gateway/methods');
  const [method, setMethod] = useState('COD');
  const change = useChange();
  const pay = usePay();
  const order = useChange((data) => {
    if (method === 'COD') {
      toast.success('Order placed');
      router.push('/customer/orders');
    } else {
      // if the gateway fails to start, the order stays in "My orders" with a retry button
      pay.mutate({ path: `/gateway/init/${data.id}`, body: { provider: method } }, { onError: () => router.push('/customer/orders') });
    }
  });

  const items: Any[] = cart.data?.items ?? [];
  const subtotal = items.reduce((sum, i) => sum + Number(i.product.priceBdt) * i.quantity, 0);
  const options = [
    { id: 'COD', label: 'Cash on delivery', icon: Banknote, on: true },
    { id: 'BKASH', label: 'bKash', icon: Smartphone, on: methods.data?.bkash },
    { id: 'SSLCOMMERZ', label: 'Card / net banking (SSLCommerz)', icon: CreditCard, on: methods.data?.sslcommerz },
  ].filter((o) => o.on);

  if (cart.isPending) return <><PageHeader title="Cart" /><Skeleton className="h-28 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /></>;
  if (!items.length) {
    return <><PageHeader title="Cart" /><Card className="space-y-3 p-10 text-center"><p className="text-muted-foreground">Your cart is empty.</p><Button asChild><Link href="/shop">Browse products</Link></Button></Card></>;
  }

  return (
    <>
      <PageHeader title="Cart" description={`${items.length} items`} />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          {items.map((i) => (
            <Card key={i.productId} className="flex gap-4 p-3">
              <ProductImage src={i.product.imageUrl} alt="" className="size-20 shrink-0 rounded-xl sm:size-24" />
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex justify-between gap-2">
                  <Link href={`/products/${i.productId}`} className="line-clamp-2 text-sm font-semibold hover:text-primary">{i.product.name}</Link>
                  <Button variant="ghost" size="icon" aria-label="Remove item" onClick={() => change.mutate({ path: `/cart/items/${i.productId}`, method: 'DELETE', success: 'Removed' })}><Trash2 /></Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-input">
                    <Button variant="ghost" size="icon" aria-label="Decrease" disabled={i.quantity <= 1 || change.isPending} onClick={() => change.mutate({ path: `/cart/items/${i.productId}`, method: 'PATCH', body: { quantity: i.quantity - 1 } })}><Minus /></Button>
                    <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                    <Button variant="ghost" size="icon" aria-label="Increase" disabled={change.isPending} onClick={() => change.mutate({ path: `/cart/items/${i.productId}`, method: 'PATCH', body: { quantity: i.quantity + 1 } })}><Plus /></Button>
                  </div>
                  <b>{formatMoney(Number(i.product.priceBdt) * i.quantity)}</b>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Card className="lg:sticky lg:top-20">
          <CardHeader><CardTitle>Checkout</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const address = String(new FormData(e.currentTarget).get('shippingAddress'));
              order.mutate({ path: '/orders', body: { paymentMethod: method === 'COD' ? 'COD' : 'ONLINE_GATEWAY', shippingAddress: address } });
            }}>
              <Field label="Delivery address"><Textarea name="shippingAddress" required minLength={5} rows={3} placeholder="House, road, area, district" /></Field>
              <fieldset className="grid gap-2">
                <legend className="mb-2 text-sm font-medium">Payment method</legend>
                {options.map(({ id, label, icon: Icon }) => (
                  <label key={id} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm', method === id ? 'border-primary bg-accent' : 'border-border')}>
                    <input type="radio" name="method" className="sr-only" checked={method === id} onChange={() => setMethod(id)} />
                    <Icon className="size-4" />{label}
                  </label>
                ))}
              </fieldset>
              <div className="flex justify-between border-t border-border pt-3 text-sm"><span className="text-muted-foreground">Subtotal</span><b>{formatMoney(subtotal)}</b></div>
              <p className="text-xs text-muted-foreground">Shipping is added per seller and shown on the order.</p>
              <Button type="submit" size="lg" className="w-full" disabled={order.isPending || pay.isPending}>
                {(order.isPending || pay.isPending) && <Loader2 className="animate-spin" />}{method === 'COD' ? 'Place order' : 'Continue to payment'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
