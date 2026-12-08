import { Occasion, OccasionsResponse } from '../interfaces/occasions.res';

export const OCCASION: Occasion = {
  id: 'o1',
  title: 'Engagement',
  description: 'Engagement',
  image: 'https://example.com/occasion.webp',
  immutable: false,
  createdAt: '2026-07-22T18:45:22.946Z',
  updatedAt: '2026-12-02T15:32:44.094Z',
};

export const OCCASIONS_RESPONSE: OccasionsResponse = {
  status: true,
  code: 200,
  payload: {
    data: [OCCASION],
    metadata: { page: 1, limit: 20, total: 1, totalPages: 1 },
  },
};
