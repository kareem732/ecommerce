import { Dialog } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { LoginService, NotificationService, SessionService } from '@org/auth-service';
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
  const openDialog = vi.fn();
  let fixture: ComponentFixture<Profile>;

  beforeEach(async () => {
    updateProfile.mockReset().mockReturnValue(of(user));
    openDialog.mockReset().mockReturnValue({ closed: of(false) });
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: AccountService, useValue: { getProfile: () => of(user), updateProfile } },
        { provide: SessionService, useValue: { setUser: vi.fn() } },
        { provide: LoginService, useValue: { logout: vi.fn() } },
        { provide: NotificationService, useValue: { success: vi.fn(), error: vi.fn() } },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: Overlay, useValue: { scrollStrategies: { block: vi.fn() } } },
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

  it('sizes the confirmation overlay for narrow screens without deleting on cancel', async () => {
    await (fixture.componentInstance as unknown as { deleteAccount(): Promise<void> }).deleteAccount();
    expect(openDialog).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      width: expect.any(String),
      maxWidth: expect.any(String),
    }));
  });
});
