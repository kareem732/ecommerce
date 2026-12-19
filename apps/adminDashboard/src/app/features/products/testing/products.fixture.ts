import { Product, ProductsResponse } from '../interfaces/products.res';

export const PRODUCT: Product = {
  id: 'p1',
  title: 'Premium Red Rose Bouquet',
  description: 'A hand-tied bouquet',
  rating: 4,
  ratings: 1,
  stock: 100,
  price: '1000',
  discountType: 'PERCENT',
  discountValue: '10',
  cover: 'https://example.com/cover.webp',
  gallery: '["https://example.com/g1.webp","https://example.com/g2.webp"]',
  categoryId: 'c1',
  subCategoryId: null,
  immutable: false,
  deletedAt: null,
  createdAt: '2026-07-22T18:45:22.946Z',
  updatedAt: '2026-12-02T15:32:44.094Z',
  category: { id: 'c1', title: 'Mixed Flowers' },
  subCategory: null,
  occasions: [],
  _count: { reviews: 1, cartItems: 0, wishlistItems: 0, orderItems: 3 },
};

export const PRODUCTS_RESPONSE: ProductsResponse = {
  status: true,
  code: 200,
  payload: {
    data: [PRODUCT],
    metadata: { page: 1, limit: 20, total: 1, totalPages: 1 },
  },
};