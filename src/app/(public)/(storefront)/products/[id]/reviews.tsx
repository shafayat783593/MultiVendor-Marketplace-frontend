'use client';

import { Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetMe } from '@/hooks/auth.hook';
import { formValues, useChange, useData } from '@/lib/api';

interface Review {
  id: string;
  rating: number;
  content: string;
  user: { fullName: string };
}

export function Reviews({ productId }: { productId: string }) {
  const { data: user } = useGetMe();
  const reviews = useData<Review[]>(`/ai/reviews/${productId}`);
  const summary = useData<string | null>(
    `/ai/summary/${productId}`,
    undefined,
    Boolean(reviews.data?.length),
  );
  const add = useChange();

  return (
    <section className="mt-12 space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">Reviews</h2>
      {summary.data && (
        <p className="flex gap-3 rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
          <Sparkles className="size-5 shrink-0" />
          <span>
            <b>AI summary:</b> {summary.data}
          </span>
        </p>
      )}
      {reviews.isPending && <Skeleton className="h-24 rounded-2xl" />}
      {reviews.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">No reviews yet.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {reviews.data?.map((r) => (
          <article key={r.id} className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{r.user.fullName}</p>
              <p className="flex" aria-label={`${r.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`size-3.5 ${n <= r.rating ? 'fill-highlight text-highlight' : 'text-border'}`}
                  />
                ))}
              </p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{r.content}</p>
          </article>
        ))}
      </div>
      {user?.role === 'CUSTOMER' && (
        <form
          className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate({
              path: `/ai/reviews/${productId}`,
              body: formValues(e.currentTarget),
              success: 'Review saved',
            });
          }}
        >
          <NativeSelect name="rating" aria-label="Rating" className="sm:w-32">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} stars
              </option>
            ))}
          </NativeSelect>
          <Input
            name="content"
            required
            minLength={5}
            aria-label="Your review"
            placeholder="Review a product you received"
          />
          <Button type="submit" disabled={add.isPending}>
            Submit
          </Button>
        </form>
      )}
    </section>
  );
}
