import { PaginationMetadata } from '../../products/interfaces/products.res';
import { Category } from '../interfaces/categories.res';
import { CATEGORIES_PAGE_SIZE } from '../categories.constants';

export interface CategoriesState {
  categories: Category[];
  metadata: PaginationMetadata | null;
  page: number;
  limit: number;
  search: string;
  deletingId: string | null;
}

export const initialCategoriesState: CategoriesState = {
  categories: [],
  metadata: null,
  page: 1,
  limit: CATEGORIES_PAGE_SIZE,
  search: '',
  deletingId: null,
};
