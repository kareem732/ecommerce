import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const toFiles = (value: unknown): File[] =>
  Array.isArray(value) ? (value as File[]) : value ? [value as File] : [];

export const fileRequired: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  toFiles(control.value).length > 0 ? null : { required: true };

export function maxFileSize(maxBytes: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    toFiles(control.value).some((file) => file.size > maxBytes) ? { fileTooLarge: true } : null;
}
