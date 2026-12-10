export type ProductSortBy =
  | 'title'
  | 'price'
  | 'rating'
  | 'createdAt'
  | 'bestSelling'
  | 'mostPopular';

export type SortOrder = 'asc' | 'desc';

export type DiscountType = 'PERCENT' | 'FIXED';

export interface DeletedProductsQuery {
  page?: number;
  limit?: number;
  categoryId?: string;
  subCategoryId?: string;
  occasionId?: string;
  search?: string;
}

export interface ProductsQuery extends DeletedProductsQuery {
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sortBy?: ProductSortBy;
  sortOrder?: SortOrder;
}

export interface CreateProductBody {
  title: string;
  description: string;
  stock: number;
  price: number;
  discountType?: DiscountType | null;
  discountValue?: number | null;
  categoryId: string;
  subCategoryId?: string | null;
  occasionIds?: string[];
  cover: string;
  gallery: string[];
}

export type UpdateProductBody = Partial<CreateProductBody>;