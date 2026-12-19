import { LookupItem, LookupOption } from '../interfaces/lookups.res';
import { ProductFormValue } from '../interfaces/product-form';
import { CreateProductBody, UpdateProductBody } from '../interfaces/products.req';
import { ProductDetail } from '../interfaces/products.res';
import { DEFAULT_DISCOUNT_TYPE } from '../products.constants';

export function toCreateBody(
  value: ProductFormValue,
  coverUrl: string,
  galleryUrls: string[],
): CreateProductBody {
  const body: CreateProductBody = {
    title: value.title.trim(),
    description: value.description.trim(),
    stock: value.stock,
    price: value.price,
    categoryId: value.categoryId,
    occasionIds: value.occasionId ? [value.occasionId] : [],
    cover: coverUrl,
    gallery: galleryUrls,
  };

  if (value.discount) {
    body.discountType = DEFAULT_DISCOUNT_TYPE;
    body.discountValue = value.discount;
  }

  return body;
}

export interface UpdateBodyOptions {
  coverUrl: string | null;
  galleryUrls: string[] | null;
  includeOccasion: boolean;
}

export function toUpdateBody(
  value: ProductFormValue,
  options: UpdateBodyOptions,
): UpdateProductBody {
  const body: UpdateProductBody = {
    title: value.title.trim(),
    description: value.description.trim(),
    stock: value.stock,
    price: value.price,
    categoryId: value.categoryId,
    discountType: value.discount ? DEFAULT_DISCOUNT_TYPE : null,
    discountValue: value.discount || null,
  };

  if (options.includeOccasion && value.occasionId) body.occasionIds = [value.occasionId];
  if (options.coverUrl) body.cover = options.coverUrl;
  if (options.galleryUrls) body.gallery = options.galleryUrls;

  return body;
}

export const toOptions = (items: LookupItem[]): LookupOption[] =>
  items.map((item) => ({ value: item.id, label: item.title }));

export const firstOccasionId = (product: ProductDetail | null): string | null =>
  product?.occasions?.[0]?.occasionId ?? null;

export function toFormPatch(product: ProductDetail) {
  return {
    title: product.title,
    description: product.description,
    price: String(Number(product.price)),
    discount: product.discountValue ? String(Number(product.discountValue)) : '',
    stock: String(product.stock),
    categoryId: product.categoryId,
    occasionId: firstOccasionId(product),
  };
}