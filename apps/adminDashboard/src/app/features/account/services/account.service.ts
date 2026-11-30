import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ApiResponse, AuthUser } from '@org/auth-service';
import { Observable, map } from 'rxjs';
import AccountEndPoint from '../enums/account-endpoints';
import { ChangePasswordRequest } from '../interfaces/change-password.models';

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

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  getProfile(): Observable<AccountProfile> {
    return this.http.get<ApiResponse<{ user: AccountProfile }>>(AccountEndPoint.PROFILE).pipe(
      map((response) => this.profileFrom(response)),
    );
  }

  updateProfile(body: ProfileChanges): Observable<AccountProfile> {
    return this.http.patch<ApiResponse<{ user: AccountProfile }>>(AccountEndPoint.PROFILE, body).pipe(
      map((response) => this.profileFrom(response)),
    );
  }

  uploadPhoto(file: File): Observable<string> {
    const body = new FormData();
    body.append('image', file);
    return this.http.post<ApiResponse<{ url: string }>>(AccountEndPoint.UPLOAD, body).pipe(
      map((response) => {
        if (!response.payload?.url) throw new Error('Missing uploaded photo URL');
        return response.payload.url;
      }),
    );
  }

  deleteAccount(): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(AccountEndPoint.DELETE_ACCOUNT);
  }

  private profileFrom(response: ApiResponse<{ user: AccountProfile }>): AccountProfile {
    if (!response.payload?.user) throw new Error('Missing profile');
    const user = response.payload.user;
    return {
      ...user,
      photo: user.photo?.startsWith('/') ? `${AccountEndPoint.API_ORIGIN}${user.photo}` : user.photo,
    };
  }

  changePassword(body: ChangePasswordRequest): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(AccountEndPoint.CHANGE_PASSWORD, body);
  }
}
