import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { LoginService, SessionService } from '@org/auth-service';
import { LanguageService } from '@org/shared-i18n';
import { of } from 'rxjs';
import { AdminLogin } from './admin-login';

describe('AdminLogin', () => {
  const login = vi.fn();
  const isAdmin = signal(false);
  let fixture: ComponentFixture<AdminLogin>;
  let navigate: ReturnType<typeof vi.spyOn>;
  const form = () => (fixture.componentInstance as unknown as { form: { setValue(value: unknown): void; touched: boolean } }).form;
  const submit = () => (fixture.componentInstance as unknown as { submit(): void }).submit();

  beforeEach(async () => {
    login.mockReset().mockReturnValue(of({}));
    isAdmin.set(false);
    await TestBed.configureTestingModule({
      imports: [AdminLogin],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: LoginService, useValue: { login } },
        { provide: SessionService, useValue: { isAdmin } },
        { provide: LanguageService, useValue: { direction: signal('ltr') } },
      ],
    }).compileComponents();
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(AdminLogin);
    fixture.detectChanges();
  });

  it('requires credentials before calling the API', () => {
    submit();
    expect(login).not.toHaveBeenCalled();
    expect(form().touched).toBe(true);
  });

  it('keeps an admin on the local dashboard after login', () => {
    isAdmin.set(true);
    form().setValue({ username: ' admin ', password: 'secret', remember: true });
    submit();
    expect(login).toHaveBeenCalledWith({ username: 'admin', password: 'secret' }, true);
    expect(navigate).toHaveBeenCalledWith('/overview');
  });

  it('returns to a protected local route after login', () => {
    isAdmin.set(true);
    vi.spyOn(TestBed.inject(ActivatedRoute).snapshot.queryParamMap, 'get').mockReturnValue('/account');
    form().setValue({ username: 'admin', password: 'secret', remember: false });
    submit();
    expect(navigate).toHaveBeenCalledWith('/account');
  });

  it('sends non-admin users to the unauthorized page', () => {
    form().setValue({ username: 'user', password: 'secret', remember: false });
    submit();
    expect(navigate).toHaveBeenCalledWith('/unauthorized');
  });
});
