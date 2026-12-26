'use client';

import { allDistricts, thanaNamesOf, upazilaNamesOf } from '@bangladeshi/bangladesh-address';
import { Banknote, CreditCard, Loader2, Smartphone } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import Loading from '@/app/loading';
import { usePay } from '@/components/dashboard/pay-buttons';
import { PageHeader } from '@/components/dashboard/widgets';
import { ProductImage } from '@/components/site/product-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, NativeSelect, Textarea } from '@/components/ui/input';
import { Field } from '@/components/ui/label';
import { useGetMe } from '@/hooks/auth.hook';
import { type Any, formValues, useChange, useData } from '@/lib/api';
import { formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';

const DISTRICTS = [...allDistricts()].sort();

/** Upazilas of a district, plus city police stations (thana) where they exist. */
function areasOf(district: string) {
  if (!district) return [];
  return [...new Set([...upazilaNamesOf(district), ...thanaNamesOf(district)])].sort();
}

/** The items being bought: one product for "Buy now", otherwise the cart. */
function useCheckoutItems() {
  const params = useSearchParams();
  const buyId = params.get('buy');
  const quantity = Math.max(1, Number(params.get('qty')) || 1);

  const product = useData(`/products/${buyId}`, undefined, Boolean(buyId));
  const cart = useData('/cart', undefined, !buyId);

  if (buyId) {
    const items: Any[] = product.data
      ? [{ productId: buyId, quantity, product: product.data }]
      : [];
    return { items, loading: product.isPending, buyNow: { productId: buyId, quantity } };
  }
  return { items: (cart.data?.items ?? []) as Any[], loading: cart.isPending, buyNow: null };
}

function Checkout() {
  const router = useRouter();
  const { data: user } = useGetMe();
  const { items, loading, buyNow } = useCheckoutItems();
  const [district, setDistrict] = useState('');
  const [method, setMethod] = useState('COD');
  const methods = useData('/gateway/methods');
  const charge = useData('/storefront/delivery-charge', { district }, Boolean(district));
  const pay = usePay();

  const order = useChange((data) => {
    if (method === 'COD') {
      toast.success('Order placed');
      router.push('/customer/orders');
      return;
    }
    // if the gateway cannot start, the order waits in "My orders" with a retry button
    pay.mutate(
      { path: `/gateway/init/${data.id}`, body: { provider: method } },
      { onError: () => router.push('/customer/orders') },
    );
  });

  // ---------- totals ----------
  const subtotal = items.reduce((sum, i) => sum + Number(i.product.priceBdt) * i.quantity, 0);
  // every seller sends a separate parcel, so the charge is per seller
  const sellerCount = new Set(items.map((i) => i.product.sellerId)).size;
  const delivery = charge.data ? charge.data.feePerSeller * sellerCount : null;

  const paymentOptions = [
    { id: 'COD', label: 'Cash on delivery', icon: Banknote, available: true },
    { id: 'BKASH', label: 'bKash', icon: Smartphone, available: methods.data?.bkash },
    {
      id: 'SSLCOMMERZ',
      label: 'Card / net banking (SSLCommerz)',
      icon: CreditCard,
      available: methods.data?.sslcommerz,
    },
  ].filter((option) => option.available);

  const placeOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formValues(event.currentTarget);
    order.mutate({
      path: '/orders',
      body: {
        paymentMethod: method === 'COD' ? 'COD' : 'ONLINE_GATEWAY',
        shipping: {
          name: form.name,
          phone: form.phone,
          district: form.district,
          upazila: form.upazila,
          address: form.address,
        },
        ...(buyNow ? { items: [buyNow] } : {}),
      },
    });
  };

  if (loading) return <Loading />;
  if (!items.length) {
    return (
      <Card className="space-y-3 p-10 text-center">
        <p className="text-muted-foreground">There is nothing to check out.</p>
        <Button asChild>
          <Link href="/shop">Browse products</Link>
        </Button>
      </Card>
    );
  }

  const busy = order.isPending || pay.isPending;

  return (
    <>
      <PageHeader
        title="Checkout"
        description={buyNow ? 'Buying one product now.' : 'Ordering your cart.'}
      />
      <form onSubmit={placeOrder} className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Delivery address</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Receiver name">
                <Input name="name" required minLength={2} defaultValue={user?.fullName} />
              </Field>
              <Field label="Phone number">
                <Input
                  name="phone"
                  required
                  pattern="01[3-9][0-9]{8}"
                  title="01XXXXXXXXX"
                  placeholder="01XXXXXXXXX"
                />
              </Field>
              <Field label="District (Jela)">
                <NativeSelect
                  name="district"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Upazila / Thana">
                {/* the key resets the list when the district changes */}
                <NativeSelect key={district} name="upazila" required disabled={!district}>
                  <option value="">{district ? 'Select upazila' : 'Select district first'}</option>
                  {areasOf(district).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </NativeSelect>
              </Field>
              <div className="sm:col-span-2">
                <Field label="House number, road and area">
                  <Textarea
                    name="address"
                    required
                    minLength={5}
                    rows={3}
                    placeholder="House 12, Road 3, Agrabad"
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment method</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {paymentOptions.map(({ id, label, icon: Icon }) => (
                <label
                  key={id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm',
                    method === id ? 'border-primary bg-accent' : 'border-border',
                  )}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    checked={method === id}
                    onChange={() => setMethod(id)}
                  />
                  <Icon className="size-4" />
                  {label}
                </label>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {items.map((i) => (
              <div key={i.productId} className="flex items-center gap-3">
                <ProductImage
                  src={i.product.imageUrl}
                  alt=""
                  className="size-12 shrink-0 rounded-lg"
                />
                <p className="min-w-0 flex-1 truncate">
                  {i.product.name} × {i.quantity}
                </p>
                <b>{formatMoney(Number(i.product.priceBdt) * i.quantity)}</b>
              </div>
            ))}
            <div className="space-y-2 border-t border-border pt-3">
              <p className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <b>{formatMoney(subtotal)}</b>
              </p>
              <p className="flex justify-between">
                <span className="text-muted-foreground">Delivery charge</span>
                <b>{delivery === null ? 'Select district' : formatMoney(delivery)}</b>
              </p>
              {sellerCount > 1 && (
                <p className="text-xs text-muted-foreground">
                  {sellerCount} sellers, so {sellerCount} parcels.
                </p>
              )}
              <p className="flex justify-between border-t border-border pt-2 text-base">
                <span>Total</span>
                <b>{formatMoney(subtotal + (delivery ?? 0))}</b>
              </p>
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {method === 'COD' ? 'Place order' : 'Continue to payment'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Checkout />
    </Suspense>
  );
}
