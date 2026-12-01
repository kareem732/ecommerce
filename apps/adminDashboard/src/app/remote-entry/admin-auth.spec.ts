import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NotificationService, provideAuth } from '@org/auth-service';
import { environment } from '../../environments/environment';
import { remoteRoutes } from './entry.routes';
import { shellAdminUrl } from '../../standalone-redirect';

describe('adminDashboard authentication', () => {
  it('opens the shell admin route when visiting the standalone remote', () => {
    expect(shellAdminUrl(new URL('http://localhost:4201/overview?period=month'))?.href)
      .toBe('http://localhost:4200/adminDashboard/overview?period=month');
    expect(shellAdminUrl(new URL('http://localhost:4200/adminDashboard'))).toBeNull();
  });

  it('redirects to login when an admin API request returns 401', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideAuth({ apiUrl: environment.apiUrl, includeHttpClient: false }),
        { provide: NotificationService, useValue: { error: vi.fn(), success: vi.fn() } },
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const routeInjector = createEnvironmentInjector(
      [...(remoteRoutes[0].providers ?? []), provideHttpClientTesting()],
      TestBed.inject(EnvironmentInjector),
    );
    const http = routeInjector.get(HttpClient);
    const requests = routeInjector.get(HttpTestingController);
    const url = `${environment.apiUrl}/api/admin/statistics`;

    http.get(url).subscribe({ error: () => undefined });
    requests.expectOne(url).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(navigate).toHaveBeenCalledWith(['/auth/login'], {
      queryParams: { returnUrl: '/' },
    });
    requests.verify();
    routeInjector.destroy();
  });
});
