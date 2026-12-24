/**
 * Format a monetary amount in Bangladeshi Taka (BDT).
 * Falls back gracefully if the BDT locale/symbol is unavailable.
 */
export function formatMoney(amount: number, currency: string = 'BDT'): string {
  try {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Fallback: prefix with the Taka symbol and group thousands.
    const sign = amount < 0 ? '-' : '';
    const abs = Math.abs(amount);
    return `${sign}৳${abs.toLocaleString('en-BD', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }
}

export function formatMoneyWithDecimals(amount: number): string {
  try {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
