import { CATEGORY } from '../testing/categories.fixture';
import {
  toCreateBody,
  toFormPatch,
  toUpdateBody,
  unwrapCategory,
} from './category-form.mapper';

const VALUE = { title: '  Flowers  ', image: null };

describe('category-form.mapper', () => {
  it('builds the create body with a trimmed title and the uploaded image url', () => {
    expect(toCreateBody(VALUE, '/img')).toEqual({ title: 'Flowers', image: '/img' });
  });

  it('builds an update body with only the title when there is no new image', () => {
    expect(toUpdateBody(VALUE, null)).toEqual({ title: 'Flowers' });
  });

  it('adds the image to the update body when a new one was uploaded', () => {
    expect(toUpdateBody(VALUE, '/img')).toEqual({ title: 'Flowers', image: '/img' });
  });

  it('patches the form with the category title', () => {
    expect(toFormPatch(CATEGORY)).toEqual({ title: 'Flowers' });
  });

  it('unwraps both payload shapes', () => {
    expect(unwrapCategory(CATEGORY)).toBe(CATEGORY);
    expect(unwrapCategory({ category: CATEGORY })).toBe(CATEGORY);
  });
});
