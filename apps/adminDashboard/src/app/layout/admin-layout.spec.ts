import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { LoginService, SessionService } from '@org/auth-service';
import { LanguageService } from '@org/shared-i18n';
import { ThemeService } from '@org/theme';
import { AdminLayout } from './admin-layout';
import { storefrontHomeUrl } from './admin-nav';

describe('AdminLayout mobile account menu', () => {
  it('opens the standalone storefront on its own port', () => {
    expect(storefrontHomeUrl(new URL('http://localhost:4201/overview')))
      .toBe('http://localhost:4202/shop/home');
    expect(storefrontHomeUrl(new URL('https://rose.example.com/adminDashboard')))
      .toBe('/shop/home');
  });
  const logout = vi.fn();
  let fixture: ComponentFixture<AdminLayout>;
  let element: HTMLElement;

  beforeEach(async () => {
    logout.mockReset();
    await TestBed.configureTestingModule({
      imports: [AdminLayout],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: SessionService, useValue: { user: signal({ firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' }) } },
        { provide: LoginService, useValue: { logout } },
        { provide: LanguageService, useValue: { direction: signal('ltr'), currentLang: signal('en'), changeLanguage: vi.fn() } },
        { provide: ThemeService, useValue: { theme: signal('light'), toggle: vi.fn() } },
      ],
    }).compileComponents();
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(AdminLayout);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('opens account and logout actions from the header avatar', () => {
    const avatar = element.querySelector('header button[aria-controls]') as HTMLButtonElement;
    expect(element.querySelector('#admin-mobile-user-menu')).toBeNull();
    avatar.click();
    fixture.detectChanges();
    const menu = element.querySelector('#admin-mobile-user-menu') as HTMLElement;
    expect(avatar.getAttribute('aria-expanded')).toBe('true');
    expect(menu.querySelector('a')?.getAttribute('href')).toBe('/account');
    expect(menu.querySelectorAll('button')).toHaveLength(1);
  });

  it('closes when tapping outside or pressing Escape', () => {
    const avatar = element.querySelector('header button[aria-controls]') as HTMLButtonElement;
    avatar.click();
    fixture.detectChanges();
    (element.querySelector('header button[aria-hidden="true"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelector('#admin-mobile-user-menu')).toBeNull();

    avatar.click();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(element.querySelector('#admin-mobile-user-menu')).toBeNull();

    avatar.click();
    fixture.detectChanges();
    avatar.click();
    fixture.detectChanges();
    expect(element.querySelector('#admin-mobile-user-menu')).toBeNull();
  });

  it('closes after selecting account and logs out from the menu', () => {
    const avatar = element.querySelector('header button[aria-controls]') as HTMLButtonElement;
    avatar.click();
    fixture.detectChanges();
    (element.querySelector('#admin-mobile-user-menu a') as HTMLAnchorElement).click();
    fixture.detectChanges();
    expect(element.querySelector('#admin-mobile-user-menu')).toBeNull();

    avatar.click();
    fixture.detectChanges();
    (element.querySelector('#admin-mobile-user-menu button') as HTMLButtonElement).click();
    expect(logout).toHaveBeenCalledOnce();
  });
});
