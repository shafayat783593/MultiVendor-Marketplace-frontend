'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, ShoppingCart, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { addToCart } from '@/api/cart.api';
import { getApiErrorMessage } from '@/lib/apiClient';
import { useGetMe } from '@/hooks/auth.hook';
import { useMarketStore } from '@/hooks/useMarketStore';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/formatMoney';

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  priceBdt: number;
  availableStock: number;
  className?: string;
}

/**
 * Add-to-Cart button for the product detail page.
 * - Guests are redirected to /login.
 * - Shows a sonner toast on success/error.
 * - Disabled when out of stock (`availableStock <= 0`).
 */
export function AddToCartButton({
  productId,
  productName,
  priceBdt,
  availableStock,
  className,
}: AddToCartButtonProps) {
  const router = useRouter();
  const { data: user, isPending } = useGetMe();
  const { addToCart: addLocal } = useMarketStore();
  const [submitting, setSubmitting] = useState(false);

  const outOfStock = availableStock <= 0;

  const handleClick = async () => {
    if (outOfStock || submitting) return;

    // Guest → redirect to login.
    if (!isPending && !user) {
      toast.error('Please sign in to add items to your cart', {
        action: {
          label: 'Sign in',
          onClick: () => router.push('/login'),
        },
      });
      router.push('/login');
      return;
    }

    setSubmitting(true);
    try {
      await addToCart(productId, 1);
      // Keep local cart count in sync for the header badge.
      addLocal(productId, 1);
      toast.success('Added to cart', {
        description: `${productName} · ${formatMoney(priceBdt)}`,
        action: {
          label: 'View cart',
          onClick: () => router.push('/customer/cart'),
        },
      });
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401 || status === 403) {
        toast.error('Please sign in to add items to your cart');
        router.push('/login');
      } else {
        toast.error(getApiErrorMessage(error, 'Could not add to cart'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={outOfStock || submitting}
      size="lg"
      className={className}
      aria-label={outOfStock ? 'Out of stock' : `Add ${productName} to cart`}
    >
      {submitting ? (
        <>
          <Loader2 className="mr-2 size-4 animate-spin" />
          Adding…
        </>
      ) : outOfStock ? (
        'Out of Stock'
      ) : (
        <>
          <ShoppingCart className="mr-2 size-4" />
          Add to Cart · {formatMoney(priceBdt)}
        </>
      )}
    </Button>
  );
}

/** Small login prompt CTA used when a guest views the product page. */
export function GuestLoginCta() {
  const router = useRouter();
  return (
    <Button variant="outline" size="lg" onClick={() => router.push('/login')}>
      <LogIn className="mr-2 size-4" />
      Sign in to buy
    </Button>
  );
}
