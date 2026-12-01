import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { LoginService, NotificationService, SessionService } from '@org/auth-service';
import { ConfirmationDialogService } from '@org/ui';
import { of } from 'rxjs';
import { AccountProfile, AccountService } from '../../services/account.service';
import { Profile } from './profile';

describe('Admin account profile', () => {
  const user: AccountProfile = {
    id: '1', username: 'admin', email: 'admin@example.com', phone: '123',
    firstName: 'Jane', lastName: 'Doe', gender: 'FEMALE', photo: null,
    emailVerified: true, phoneVerified: true, role: 'ADMIN',
  };
  const updateProfile = vi.fn();
  const confirm = vi.fn();
  const deleteAccount = vi.fn();
  let fixture: ComponentFixture<Profile>;

  beforeEach(async () => {
    updateProfile.mockReset().mockReturnValue(of(user));
    confirm.mockReset().mockResolvedValue(false);
    deleteAccount.mockReset().mockReturnValue(of(null));
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: AccountService, useValue: { getProfile: () => of(user), updateProfile, deleteAccount } },
        { provide: SessionService, useValue: { setUser: vi.fn() } },
        { provide: LoginService, useValue: { logout: vi.fn() } },
        { provide: NotificationService, useValue: { success: vi.fn(), error: vi.fn() } },
        { provide: ConfirmationDialogService, useValue: { confirm } },
      ],
    }).compileComponents();
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
  });

  it('fills the account form from the profile response', () => {
    const firstName = fixture.nativeElement.querySelector('input[id^="app-input"]') as HTMLInputElement;
    expect(firstName.value).toBe('Jane');
    const email = fixture.nativeElement.querySelector('input[type="email"]') as HTMLInputElement;
    expect(email.value).toBe('admin@example.com');
  });

  it('submits editable fields without the disabled email or gender', () => {
    (fixture.componentInstance as unknown as { save(): void }).save();
    expect(updateProfile).toHaveBeenCalledWith({ firstName: 'Jane', lastName: 'Doe', phone: '123' });
  });

  it('does not delete the account when confirmation is cancelled', async () => {
    await (fixture.componentInstance as unknown as { deleteAccount(): Promise<void> }).deleteAccount();
    expect(confirm).toHaveBeenCalledOnce();
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it('deletes the account after confirmation', async () => {
    confirm.mockResolvedValue(true);
    await (fixture.componentInstance as unknown as { deleteAccount(): Promise<void> }).deleteAccount();
    expect(deleteAccount).toHaveBeenCalledOnce();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService, SessionService } from '@org/auth-service';
import { of } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { AccountProfile } from '../../interfaces/change-password.models';
import { Profile } from './profile';

describe('Admin account profile', () => {
  const user: AccountProfile = {
    id: '1', username: 'admin', email: 'admin@example.com', phone: '123',
    firstName: 'Jane', lastName: 'Doe', gender: 'FEMALE', photo: null,
    emailVerified: true, phoneVerified: true, role: 'ADMIN',
  };
  const updateProfile = vi.fn();
  let fixture: ComponentFixture<Profile>;

  beforeEach(async () => {
    updateProfile.mockReset().mockReturnValue(of(user));
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: AccountService, useValue: { getProfile: () => of(user), updateProfile } },
        { provide: SessionService, useValue: { setUser: vi.fn() } },
        { provide: NotificationService, useValue: { success: vi.fn(), error: vi.fn() } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
  });

  it('fills the account form from the profile response', () => {
    const firstName = fixture.nativeElement.querySelector('input[id^="app-input"]') as HTMLInputElement;
    expect(firstName.value).toBe('Jane');
    const email = fixture.nativeElement.querySelector('input[type="email"]') as HTMLInputElement;
    expect(email.value).toBe('admin@example.com');
  });

  it('submits editable fields without the disabled email or gender', () => {
    (fixture.componentInstance as unknown as { save(): void }).save();
    expect(updateProfile).toHaveBeenCalledWith({ firstName: 'Jane', lastName: 'Doe', phone: '123' });
  });

});
