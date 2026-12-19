import { DiscountType } from './products.req';

export interface ProductCategory {
  id: string;
  title: string;
}

export interface ProductOccasion {
  id: string;
  title: string;
  description: string;
  image: string | null;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductOccasionLink {
  id: string;
  productId: string;
  occasionId: string;
  createdAt: string;
  occasion: ProductOccasion;
}

export interface ProductCount {
  reviews: number;
  cartItems: number;
  wishlistItems: number;
  orderItems: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  rating: number;
  ratings: number;
  stock: number;
  price: string;
  discountType: DiscountType | null;
  discountValue: string | null;
  cover: string;
  gallery: string;
  categoryId: string;
  subCategoryId: string | null;
  immutable: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  category: ProductCategory;
  subCategory: ProductCategory | null;
  occasions: ProductOccasionLink[];
  _count: ProductCount;
}

export interface ProductReviewUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
}

export interface ProductReview {
  id: string;
  userId: string;
  productId: string;
  headline: string;
  content: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
  user: ProductReviewUser;
}

export type ProductDetail = Omit<Product, '_count'> & {
  reviews?: ProductReview[];
  _count?: Partial<ProductCount>;
};

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsPayload {
  data: Product[];
  metadata: PaginationMetadata;
}

export interface ProductsResponse {
  status: boolean;
  code: number;
  payload: ProductsPayload;
}

export interface ProductResponse {
  status: boolean;
  code: number;
  payload: Product;
}

export interface ProductDetailResponse {
  status: boolean;
  code: number;
  payload: { product: ProductDetail };
}

export interface MessageResponse {
  status: boolean;
  code: number;
  message?: string;
  payload?: unknown;
}

export interface UploadPayload {
  url: string;
}

export interface UploadResponse {
  status: boolean;
  code: number;
  payload: UploadPayload;
}
