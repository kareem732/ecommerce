import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { skipSuccessNotification } from '@org/auth-service';
import { Observable } from 'rxjs';
import UploadApi from '../bases/upload.Api';
import OccasionsEndPoint from '../enums/end-points';
import { UploadResponse } from '../interfaces/occasions.res';

@Injectable({
  providedIn: 'root',
})
export class UploadService implements UploadApi {
  private readonly _httpClient = inject(HttpClient);

  uploadImage(file: File, context: HttpContext = skipSuccessNotification()): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);

    return this._httpClient.post<UploadResponse>(OccasionsEndPoint.UPLOAD, formData, { context });
  }
}
