import { CategoriesResponse, Category } from '../interfaces/categories.res';

export const CATEGORY: Category = {
  id: 'c1',
  title: 'Flowers',
  description: null,
  image: 'https://example.com/flowers.webp',
  immutable: false,
  createdAt: '2026-07-22T18:45:22.946Z',
  updatedAt: '2026-12-02T15:32:44.094Z',
  subCategories: [],
  _count: { products: 65 },
};

export const CATEGORIES_RESPONSE: CategoriesResponse = {
  status: true,
  code: 200,
  payload: {
    data: [CATEGORY],
    metadata: { page: 1, limit: 10, total: 1, totalPages: 1 },
  },
};
