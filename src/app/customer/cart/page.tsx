'use client';

import Link from 'next/link';
import { useMarketStore } from '@/hooks/useMarketStore';
import { Button } from '@/components/ui/button';

export default function CustomerCartPage() {
  const { cart, removeFromCart, clearCart } = useMarketStore();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Cart</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Your saved cart items.</p>
      </div>

      <div className="rounded-2xl border-2 border-border bg-card p-5 shadow-sm">
        {cart.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link href="/shop" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Go to shop</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <div key={item.productId} className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
                <div>
                  <p className="font-bold text-foreground">Product ID: {item.productId.slice(0, 8)}...</p>
                  <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                </div>
                <Button variant="outline" className="rounded-full border-2 font-bold" onClick={() => removeFromCart(item.productId)}>Remove</Button>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-sm font-medium text-muted-foreground">Items: <span className="font-bold text-foreground">{cart.reduce((s,i)=>s+i.quantity,0)}</span></p>
              <Button variant="outline" className="rounded-full border-2 font-bold" onClick={clearCart}>Clear cart</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
