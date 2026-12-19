import { Product } from '../interfaces/products.res';

export function parseGallery(product: Pick<Product, 'gallery'>): string[] {
  try {
    const parsed: unknown = JSON.parse(product.gallery);
    return Array.isArray(parsed) ? parsed.filter((u): u is string => typeof u === 'string') : [];
  } catch {
    return [];
  }
}

export function priceAfterDiscount(
  price: number,
  discountType: string | null | undefined,
  discountValue: number | null | undefined,
): number {
  if (!discountType || !discountValue) return price;

  const result =
    discountType === 'PERCENT' ? price - (price * discountValue) / 100 : price - discountValue;

  return Math.max(0, Math.round(result * 100) / 100);
}

export function productSales(product: Pick<Product, '_count'>): number {
  return product._count.orderItems;
}
