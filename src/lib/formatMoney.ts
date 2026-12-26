export function formatMoney(amount: number | string | null | undefined) {
  return `৳${Number(amount ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '-';
