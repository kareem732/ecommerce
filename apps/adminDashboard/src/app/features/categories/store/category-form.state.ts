import { Category } from '../interfaces/categories.res';

export interface CategoryFormState {
  category: Category | null;
  categoryError: boolean;
  submitting: boolean;
}

export const initialCategoryFormState: CategoryFormState = {
  category: null,
  categoryError: false,
  submitting: false,
};
