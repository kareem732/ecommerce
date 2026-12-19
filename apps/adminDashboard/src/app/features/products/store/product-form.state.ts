import { LookupItem } from '../interfaces/lookups.res';
import { ProductDetail } from '../interfaces/products.res';

export interface ProductFormState {
  categories: LookupItem[];
  occasions: LookupItem[];
  lookupsLoading: boolean;
  product: ProductDetail | null;
  productError: boolean;
  submitting: boolean;
}

export const initialProductFormState: ProductFormState = {
  categories: [],
  occasions: [],
  lookupsLoading: false,
  product: null,
  productError: false,
  submitting: false,
};