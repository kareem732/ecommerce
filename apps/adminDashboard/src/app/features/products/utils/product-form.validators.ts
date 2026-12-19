import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DEFAULT_DISCOUNT_TYPE } from '../products.constants';

const toFiles = (value: unknown): File[] =>
  Array.isArray(value) ? (value as File[]) : value ? [value as File] : [];

export const filesRequired: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  toFiles(control.value).length > 0 ? null : { required: true };

export function maxFileSize(maxBytes: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    toFiles(control.value).some((file) => file.size > maxBytes) ? { fileTooLarge: true } : null;
}

export const discountWithinPrice: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const price = Number(group.get('price')?.value);
  const discount = Number(group.get('discount')?.value);
  if (!price || !discount) return null;

  const max = DEFAULT_DISCOUNT_TYPE === 'PERCENT' ? 100 : price;
  return discount > max ? { discountTooHigh: true } : null;
};
