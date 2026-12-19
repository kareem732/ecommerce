import { CreateCategoryBody, UpdateCategoryBody } from '../interfaces/categories.req';
import { Category, CategoryPayload } from '../interfaces/categories.res';
import { CategoryFormValue } from '../interfaces/category-form';

export const unwrapCategory = (payload: CategoryPayload): Category =>
  'category' in payload ? payload.category : payload;

export function toCreateBody(value: CategoryFormValue, imageUrl: string): CreateCategoryBody {
  return {
    title: value.title.trim(),
    image: imageUrl,
  };
}

export function toUpdateBody(value: CategoryFormValue, imageUrl: string | null): UpdateCategoryBody {
  const body: UpdateCategoryBody = { title: value.title.trim() };

  if (imageUrl) body.image = imageUrl;

  return body;
}

export const toFormPatch = (category: Category) => ({ title: category.title });
