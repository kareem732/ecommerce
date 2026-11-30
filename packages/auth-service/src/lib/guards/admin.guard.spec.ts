import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { adminGuard } from './admin.guard';
import { makeJwt, provideAuthConfigForTests } from '../testing/auth-testing';

describe('adminGuard', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, { url: '/adminDashboard' } as RouterStateSnapshot),
    );
  const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  beforeEach(() => {
    document.cookie = 'rose_token=; Max-Age=0; path=/';
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideAuthConfigForTests(),
      ],
    });
  });

  afterEach(() => { document.cookie = 'rose_token=; Max-Age=0; path=/'; });

  it('allows logged-in admins', () => {
    document.cookie = `rose_token=${makeJwt({ role: 'ADMIN' })}; path=/`;
    expect(run()).toBe(true);
  });

  it('redirects logged-in non-admins to the unauthorized page', () => {
    document.cookie = `rose_token=${makeJwt({ role: 'USER' })}; path=/`;
    const result = run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(serialize(result)).toBe('/unauthorized');
  });

  it('redirects guests to login with a returnUrl', () => {
    const result = run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(serialize(result)).toBe('/auth/login?returnUrl=%2FadminDashboard');
  });

  it('redirects an expired admin token to login', () => {
    document.cookie = `rose_token=${makeJwt({ role: 'ADMIN' }, -1)}; path=/`;
    expect(serialize(run())).toBe('/auth/login?returnUrl=%2FadminDashboard');
  });
});
