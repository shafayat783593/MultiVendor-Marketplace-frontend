'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/dashboard/widgets';
import { ProductImage } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { type Any, useChange, useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';

export default function Cart() {
  const cart = useData('/cart');
  const change = useChange();

  const items: Any[] = cart.data?.items ?? [];
  const subtotal = items.reduce((sum, i) => sum + Number(i.product.priceBdt) * i.quantity, 0);
  if (cart.isPending)
    return (
      <>
        <PageHeader title="Cart" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </>
    );
  if (!items.length) {
    return (
      <>
        <PageHeader title="Cart" />
        <Card className="space-y-3 p-10 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Button asChild>
            <Link href="/shop">Browse products</Link>
          </Button>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Cart" description={`${items.length} items`} />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          {items.map((i) => (
            <Card key={i.productId} className="flex gap-4 p-3">
              <ProductImage
                src={i.product.imageUrl}
                alt=""
                className="size-20 shrink-0 rounded-xl sm:size-24"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex justify-between gap-2">
                  <Link
                    href={`/products/${i.productId}`}
                    className="line-clamp-2 text-sm font-semibold hover:text-primary"
                  >
                    {i.product.name}
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove item"
                    onClick={() =>
                      change.mutate({
                        path: `/cart/items/${i.productId}`,
                        method: 'DELETE',
                        success: 'Removed',
                      })
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-input">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Decrease"
                      disabled={i.quantity <= 1 || change.isPending}
                      onClick={() =>
                        change.mutate({
                          path: `/cart/items/${i.productId}`,
                          method: 'PATCH',
                          body: { quantity: i.quantity - 1 },
                        })
                      }
                    >
                      <Minus />
                    </Button>
                    <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Increase"
                      disabled={change.isPending}
                      onClick={() =>
                        change.mutate({
                          path: `/cart/items/${i.productId}`,
                          method: 'PATCH',
                          body: { quantity: i.quantity + 1 },
                        })
                      }
                    >
                      <Plus />
                    </Button>
                  </div>
                  <b>{formatMoney(Number(i.product.priceBdt) * i.quantity)}</b>
                </div>
              </div>
            </Card>
          ))}
        </div>
        {/* address and payment are filled in on the checkout page */}
        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <b>{formatMoney(subtotal)}</b>
            </p>
            <p className="text-xs text-muted-foreground">
              Delivery charge is shown at checkout, based on your district.
            </p>
            <Button asChild size="lg" className="w-full">
              <Link href="/customer/checkout">Checkout</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
