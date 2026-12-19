import { PRODUCT } from '../testing/products.fixture';
import { parseGallery, priceAfterDiscount, productSales } from './product.mapper';

describe('product.mapper', () => {
  describe('parseGallery', () => {
    it('parses the JSON string into an array', () => {
      expect(parseGallery(PRODUCT)).toEqual([
        'https://example.com/g1.webp',
        'https://example.com/g2.webp',
      ]);
    });

    it('returns an empty array for "[]"', () => {
      expect(parseGallery({ gallery: '[]' })).toEqual([]);
    });

    it('returns an empty array for invalid json', () => {
      expect(parseGallery({ gallery: 'not json' })).toEqual([]);
    });

    it('returns an empty array when the value is not an array', () => {
      expect(parseGallery({ gallery: '{"a":1}' })).toEqual([]);
    });
  });

  describe('priceAfterDiscount', () => {
    it('applies a percent discount', () => {
      expect(priceAfterDiscount(440, 'PERCENT', 50)).toBe(220);
    });

    it('applies a fixed discount', () => {
      expect(priceAfterDiscount(440, 'FIXED', 50)).toBe(390);
    });

    it('returns the price when there is no discount', () => {
      expect(priceAfterDiscount(440, null, null)).toBe(440);
    });

    it('never goes below zero', () => {
      expect(priceAfterDiscount(40, 'FIXED', 50)).toBe(0);
    });
  });

  it('productSales returns the order items count', () => {
    expect(productSales(PRODUCT)).toBe(3);
  });
});