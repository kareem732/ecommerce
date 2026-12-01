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
