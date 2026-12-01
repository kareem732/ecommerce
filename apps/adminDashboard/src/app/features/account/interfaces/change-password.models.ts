import { FormControl } from '@angular/forms';
import { AuthUser } from '@org/auth-service';

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordForm {
  currentPassword: FormControl<string>;
  newPassword: FormControl<string>;
  confirmPassword: FormControl<string>;
}
export interface AccountProfile extends AuthUser {
  photo: string | null;
  updatedAt?: string;
}

export interface ProfileChanges {
  firstName: string;
  lastName: string;
  phone: string;
  photo?: string;
}
