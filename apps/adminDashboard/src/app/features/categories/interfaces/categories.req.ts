export interface CategoriesQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateCategoryBody {
  title: string;
  description?: string | null;
  image: string;
}

export type UpdateCategoryBody = Partial<CreateCategoryBody>;
