import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { of } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { ChangePassword } from './change-password';

interface Internals {
  submit(): void;
  confirmPasswordError(): string;
  form: FormGroup;
}

describe('ChangePassword', () => {
  const changePassword = vi.fn();
  const notifications = { success: vi.fn(), error: vi.fn() };

  let fixture: ComponentFixture<ChangePassword>;
  let component: Internals;

  beforeEach(async () => {
    changePassword.mockReset().mockReturnValue(of({ status: true, code: 200 }));
    notifications.success.mockReset();
    notifications.error.mockReset();

    await TestBed.configureTestingModule({
      imports: [ChangePassword],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: AccountService, useValue: { changePassword } },
        { provide: NotificationService, useValue: notifications },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangePassword);
    fixture.detectChanges();
    component = fixture.componentInstance as unknown as Internals;
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('does not submit an invalid form', () => {
    component.submit();
    expect(changePassword).not.toHaveBeenCalled();
  });

  it('flags a mismatch between new and confirm password', () => {
    component.form.controls['newPassword'].setValue('NewPass1');
    component.form.controls['confirmPassword'].setValue('Other1');
    component.form.controls['confirmPassword'].markAsTouched();
    expect(component.confirmPasswordError()).toBeTruthy();
  });

  it('submits a valid form, notifies success, and resets', () => {
    component.form.setValue({
      currentPassword: 'OldPass1',
      newPassword: 'NewPass1',
      confirmPassword: 'NewPass1',
    });

    component.submit();

    expect(changePassword).toHaveBeenCalledWith({
      currentPassword: 'OldPass1',
      newPassword: 'NewPass1',
      confirmPassword: 'NewPass1',
    });
    expect(notifications.success).toHaveBeenCalled();
    expect(component.form.getRawValue().newPassword).toBe('');
  });
});
