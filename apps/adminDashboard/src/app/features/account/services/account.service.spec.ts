import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AUTH_CONFIG, TokenService, authInterceptor } from '@org/auth-service';
import { environment } from '../../../../environments/environment';
import AccountEndPoint from '../enums/account-endpoints';
import { AccountService } from './account.service';

describe('AccountService profile', () => {
  let service: AccountService;
  let http: HttpTestingController;
  const user = {
    id: '1', username: 'admin', email: 'admin@example.com', phone: '123',
    firstName: 'Jane', lastName: 'Doe', gender: 'FEMALE' as const,
    photo: '/avatar.png', emailVerified: true, phoneVerified: true,
    role: 'ADMIN' as const,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      { provide: AUTH_CONFIG, useValue: { apiUrl: environment.apiUrl } },
      { provide: TokenService, useValue: { getToken: () => 'test-token' } },
    ] });
    service = TestBed.inject(AccountService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the profile and resolves a relative photo URL', () => {
    let photo: string | null = null;
    service.getProfile().subscribe((profile) => photo = profile.photo);
    http.expectOne(AccountEndPoint.PROFILE).flush({ status: true, code: 0, payload: { user } });
    expect(photo).toBe(`${AccountEndPoint.API_ORIGIN}/avatar.png`);
  });

  it('sends only editable fields when updating the profile', () => {
    const changes = { firstName: 'Jane', lastName: 'Smith', phone: '456' };
    service.updateProfile(changes).subscribe();
    const request = http.expectOne(AccountEndPoint.PROFILE);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(changes);
    request.flush({ status: true, code: 0, payload: { user } });
  });

  it('deletes the account through the existing account endpoint', () => {
    service.deleteAccount().subscribe();
    const request = http.expectOne(AccountEndPoint.DELETE_ACCOUNT);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    request.flush({ status: true, code: 0 });
  });

  it('sends both passwords with the bearer token', () => {
    const body = {
      currentPassword: 'OldPass1!', newPassword: 'NewSecurePass1!',
      confirmPassword: 'NewSecurePass1!',
    };
    service.changePassword(body).subscribe();
    const request = http.expectOne(AccountEndPoint.CHANGE_PASSWORD);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    request.flush({ status: true, code: 200 });
  });
});
