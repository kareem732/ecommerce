import { PaginationMetadata, Product } from '../interfaces/products.res';
import { PRODUCTS_PAGE_SIZE } from '../products.constants';

export interface ProductsState {
  products: Product[];
  metadata: PaginationMetadata | null;
  page: number;
  limit: number;
  search: string;
  deletingId: string | null;
}

export const initialProductsState: ProductsState = {
  products: [],
  metadata: null,
  page: 1,
  limit: PRODUCTS_PAGE_SIZE,
  search: '',
  deletingId: null,
};