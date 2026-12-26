import type { Product } from '@/types/index';

export const stockOf = (p: Product) =>
  Math.max(0, (p.inventory?.physicalQuantity ?? 0) - (p.inventory?.reservedQuantity ?? 0));

/** Real discount only: needs a compare-at price above the selling price. */
export const discountOf = (p: {
  priceBdt: number | string;
  compareAtPriceBdt?: number | string | null;
}) => {
  const price = Number(p.priceBdt);
  const was = Number(p.compareAtPriceBdt ?? 0);
  return was > price ? Math.round(((was - price) / was) * 100) : 0;
};
