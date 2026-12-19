import { ProductFormValue } from '../interfaces/product-form';
import { PRODUCT } from '../testing/products.fixture';
import {
  firstOccasionId,
  toCreateBody,
  toFormPatch,
  toOptions,
  toUpdateBody,
} from './product-form.mapper';

const file = new File(['x'], 'a.png', { type: 'image/png' });

const VALUE: ProductFormValue = {
  title: '  Red Roses ',
  description: ' A dozen ',
  price: 100,
  discount: 10,
  stock: 5,
  cover: file,
  gallery: [file],
  categoryId: 'c1',
  occasionId: 'o1',
};

describe('toCreateBody', () => {
  it('maps the form value and the uploaded urls', () => {
    expect(toCreateBody(VALUE, '/api/upload/temp/cover', ['/api/upload/temp/g1'])).toEqual({
      title: 'Red Roses',
      description: 'A dozen',
      stock: 5,
      price: 100,
      categoryId: 'c1',
      occasionIds: ['o1'],
      cover: '/api/upload/temp/cover',
      gallery: ['/api/upload/temp/g1'],
      discountType: 'PERCENT',
      discountValue: 10,
    });
  });

  it('omits the discount fields when there is no discount', () => {
    const body = toCreateBody({ ...VALUE, discount: null }, 'cover', []);

    expect(body.discountType).toBeUndefined();
    expect(body.discountValue).toBeUndefined();
  });

  it('omits the discount fields when the discount is zero', () => {
    const body = toCreateBody({ ...VALUE, discount: 0 }, 'cover', []);

    expect(body.discountType).toBeUndefined();
  });

  it('sends no occasions when none is selected', () => {
    expect(toCreateBody({ ...VALUE, occasionId: null }, 'cover', []).occasionIds).toEqual([]);
  });
});

describe('toUpdateBody', () => {
  const NO_CHANGES = { coverUrl: null, galleryUrls: null, includeOccasion: false };

  it('maps the text fields and the discount', () => {
    expect(toUpdateBody(VALUE, NO_CHANGES)).toEqual({
      title: 'Red Roses',
      description: 'A dozen',
      stock: 5,
      price: 100,
      categoryId: 'c1',
      discountType: 'PERCENT',
      discountValue: 10,
    });
  });

  it('sends nulls to clear the discount', () => {
    const body = toUpdateBody({ ...VALUE, discount: null }, NO_CHANGES);

    expect(body.discountType).toBeNull();
    expect(body.discountValue).toBeNull();
  });

  it('leaves the images alone when nothing new was uploaded', () => {
    const body = toUpdateBody(VALUE, NO_CHANGES);

    expect(body.cover).toBeUndefined();
    expect(body.gallery).toBeUndefined();
  });

  it('sends the new cover and gallery urls when uploaded', () => {
    const body = toUpdateBody(VALUE, {
      coverUrl: '/api/upload/temp/c',
      galleryUrls: ['/api/upload/temp/g'],
      includeOccasion: false,
    });

    expect(body.cover).toBe('/api/upload/temp/c');
    expect(body.gallery).toEqual(['/api/upload/temp/g']);
  });

  it('sends occasionIds only when asked to', () => {
    expect(toUpdateBody(VALUE, NO_CHANGES).occasionIds).toBeUndefined();
    expect(toUpdateBody(VALUE, { ...NO_CHANGES, includeOccasion: true }).occasionIds).toEqual([
      'o1',
    ]);
  });

  it('never sends an empty occasion', () => {
    const body = toUpdateBody(
      { ...VALUE, occasionId: null },
      { ...NO_CHANGES, includeOccasion: true },
    );

    expect(body.occasionIds).toBeUndefined();
  });
});

describe('toOptions', () => {
  it('maps lookup items to select options', () => {
    expect(toOptions([{ id: 'c1', title: 'Roses' }])).toEqual([{ value: 'c1', label: 'Roses' }]);
  });
});

describe('firstOccasionId', () => {
  it('returns null without a product or without occasions', () => {
    expect(firstOccasionId(null)).toBeNull();
    expect(firstOccasionId(PRODUCT)).toBeNull();
  });

  it('returns the id of the first occasion', () => {
    const product = { ...PRODUCT, occasions: [{ occasionId: 'o1' }] } as typeof PRODUCT;

    expect(firstOccasionId(product)).toBe('o1');
  });
});

describe('toFormPatch', () => {
  it('maps the product to the string values of the form', () => {
    expect(toFormPatch(PRODUCT)).toEqual({
      title: 'Premium Red Rose Bouquet',
      description: 'A hand-tied bouquet',
      price: '1000',
      discount: '10',
      stock: '100',
      categoryId: 'c1',
      occasionId: null,
    });
  });

  it('leaves the discount empty when the product has none', () => {
    expect(toFormPatch({ ...PRODUCT, discountValue: null }).discount).toBe('');
  });
});