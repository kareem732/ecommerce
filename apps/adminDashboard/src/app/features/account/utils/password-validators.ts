import { AbstractControl, ValidationErrors } from '@angular/forms';

export const STRONG_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const fieldsMatch =
  (field: string, confirmField: string) =>
  (group: AbstractControl): ValidationErrors | null =>
    group.get(field)?.value === group.get(confirmField)?.value ? null : { mismatch: true };
