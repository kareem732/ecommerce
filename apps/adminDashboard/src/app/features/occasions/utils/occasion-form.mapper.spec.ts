import { OccasionFormValue } from '../interfaces/occasion-form';
import { toCreateBody, toUpdateBody } from './occasion-form.mapper';

const value = (overrides: Partial<OccasionFormValue> = {}): OccasionFormValue => ({
  title: '  Wedding  ',
  image: null,
  ...overrides,
});

describe('occasion-form.mapper', () => {
  describe('toCreateBody', () => {
    it('trims the title and reuses it as the description', () => {
      expect(toCreateBody(value(), 'https://cdn/img.png')).toEqual({
        title: 'Wedding',
        description: 'Wedding',
        image: 'https://cdn/img.png',
      });
    });
  });

  describe('toUpdateBody', () => {
    it('sends the title, derived description and the new image', () => {
      expect(toUpdateBody(value(), 'https://cdn/new.png')).toEqual({
        title: 'Wedding',
        description: 'Wedding',
        image: 'https://cdn/new.png',
      });
    });

    it('omits the image when none was uploaded', () => {
      expect(toUpdateBody(value(), null)).toEqual({
        title: 'Wedding',
        description: 'Wedding',
      });
    });
  });
});
