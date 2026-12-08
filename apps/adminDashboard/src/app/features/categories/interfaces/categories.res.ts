import { PaginationMetadata } from '../../products/interfaces/products.res';

export interface CategoryRef {
  id: string;
  title: string;
}

export interface Category {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  subCategories: CategoryRef[];
  _count: { products: number };
}

export interface CategoriesPayload {
  data: Category[];
  metadata: PaginationMetadata;
}

export interface CategoriesResponse {
  status: boolean;
  code: number;
  payload: CategoriesPayload;
}

/** `GET /categories/{id}` and create/update may return the category bare or wrapped. */
export type CategoryPayload = Category | { category: Category };

export interface CategoryResponse {
  status: boolean;
  code: number;
  payload: CategoryPayload;
}

export interface MessageResponse {
  status: boolean;
  code: number;
  message?: string;
  payload?: unknown;
}
