'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useGetMe } from '@/hooks/auth.hook';
import { useChange } from '@/lib/api';

export function useAddToCart() {
  const router = useRouter();
  const { data: user } = useGetMe();
  const change = useChange();
  return {
    isPending: change.isPending,
    add: (productId: string, quantity = 1) => {
      if (!user) {
        toast.info('Please sign in to add items to your cart');
        router.push('/login');
        return;
      }
      if (user.role !== 'CUSTOMER') {
        toast.info('Only customer accounts can buy products');
        return;
      }
      change.mutate({ path: '/cart/items', body: { productId, quantity }, success: 'Added to cart' });
    },
  };
}
