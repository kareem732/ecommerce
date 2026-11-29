import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ApiResponse } from '@org/auth-service';
import { Observable } from 'rxjs';
import AccountEndPoint from '../enums/account-endpoints';
import { ChangePasswordRequest } from '../interfaces/change-password.models';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  changePassword(body: ChangePasswordRequest): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(AccountEndPoint.CHANGE_PASSWORD, body);
  }
}
