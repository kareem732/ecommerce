import {
  ACTIONS_COLUMN,
  DATA_COLUMNS,
  formatPrice,
  formatRating,
  ROW_ACTIONS,
} from './products.table';
import { PRODUCT } from './testing/products.fixture';

describe('products.table', () => {
  it('formats the price with thousands separators and the currency', () => {
    expect(formatPrice(1234567)).toBe('1,234,567 EGP');
    expect(formatPrice('104')).toBe('104 EGP');
  });

  it('formats the rating rounded to one decimal with the count', () => {
    expect(formatRating(null, { ...PRODUCT, rating: 3.666, ratings: 3 })).toBe('3.7/5 (3)');
    expect(formatRating(null, { ...PRODUCT, rating: 0, ratings: 0 })).toBe('0/5 (0)');
  });

  it('exposes the data columns', () => {
    expect(DATA_COLUMNS.map((c) => c.field)).toEqual([
      'title',
      'price',
      'stock',
      '_count.orderItems',
      'rating',
    ]);
  });

  it('exposes the actions column and the row actions', () => {
    expect(ACTIONS_COLUMN.field).toBe('actions');
    expect(ROW_ACTIONS.map((a) => a.id)).toEqual(['edit', 'delete']);
  });
});