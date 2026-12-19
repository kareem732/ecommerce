import { FormControl, FormGroup } from '@angular/forms';
import { discountWithinPrice, filesRequired, maxFileSize } from './product-form.validators';

const file = (size = 10) => {
  const f = new File(['x'], 'a.png');
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('product-form validators', () => {
  describe('filesRequired', () => {
    it('fails for null and empty arrays', () => {
      expect(filesRequired(new FormControl(null))).toEqual({ required: true });
      expect(filesRequired(new FormControl([]))).toEqual({ required: true });
    });

    it('passes for a file or a non-empty array', () => {
      expect(filesRequired(new FormControl(file()))).toBeNull();
      expect(filesRequired(new FormControl([file()]))).toBeNull();
    });
  });

  describe('maxFileSize', () => {
    const validator = maxFileSize(100);

    it('passes when every file is within the limit', () => {
      expect(validator(new FormControl([file(50), file(100)]))).toBeNull();
    });

    it('fails when a file is too large', () => {
      expect(validator(new FormControl(file(101)))).toEqual({ fileTooLarge: true });
      expect(validator(new FormControl([file(10), file(101)]))).toEqual({ fileTooLarge: true });
    });

    it('passes when there is no file', () => {
      expect(validator(new FormControl(null))).toBeNull();
    });
  });

  describe('discountWithinPrice', () => {
    const group = (price: string, discount: string) =>
      new FormGroup({ price: new FormControl(price), discount: new FormControl(discount) });

    it('passes when there is no discount or no price', () => {
      expect(discountWithinPrice(group('100', ''))).toBeNull();
      expect(discountWithinPrice(group('', '10'))).toBeNull();
    });

    it('passes for a valid percent discount', () => {
      expect(discountWithinPrice(group('100', '50'))).toBeNull();
    });

    it('fails when the percent discount is over 100', () => {
      expect(discountWithinPrice(group('100', '101'))).toEqual({ discountTooHigh: true });
    });
  });
});
