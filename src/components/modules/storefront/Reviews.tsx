'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, getApiErrorMessage } from '@/lib/apiClient';

export function Reviews({ productId }: { productId: string }) {
  const client = useQueryClient();
  const reviews = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () =>
      apiFetch<{
        data: { id: string; rating: number; content: string; user: { fullName: string } }[];
      }>(`/api/v1/ai/reviews/${productId}`),
  });
  const summary = useQuery({
    queryKey: ['summary', productId],
    queryFn: () => apiFetch<{ data: string | null }>(`/api/v1/ai/summary/${productId}`),
    retry: false,
  });
  const add = useMutation({
    mutationFn: (body: object) =>
      apiFetch(`/api/v1/ai/reviews/${productId}`, { method: 'POST', body }),
    onSuccess: () => {
      toast.success('Review saved');
      client.invalidateQueries();
    },
    onError: (e) => toast.error(getApiErrorMessage(e)),
  });
  return (
    <section className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <h2 className="text-2xl font-bold">Reviews</h2>
      {summary.data?.data && (
        <p className="rounded-xl border border-primary bg-card p-4 text-sm">
          <strong>AI summary: </strong>
          {summary.data.data}
        </p>
      )}
      {reviews.data?.data.map((r) => (
        <p key={r.id} className="border-b border-border pb-2 text-sm">
          <strong>{r.user.fullName}</strong> ({r.rating}/5): {r.content}
        </p>
      ))}
      {reviews.data?.data.length === 0 && <p className="text-muted-foreground">No reviews yet.</p>}
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <select
          name="rating"
          aria-label="Rating"
          className="rounded-lg border border-border bg-background px-2"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>
        <input
          name="content"
          required
          minLength={5}
          aria-label="Your review"
          placeholder="Write your review"
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg border border-border px-4 text-sm font-medium">
          Submit
        </button>
      </form>
    </section>
  );
}
