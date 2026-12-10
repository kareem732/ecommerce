import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import UploadApi from '../bases/upload.Api';
import ProductsEndPoint from '../enums/end-points';
import { UploadResponse } from '../interfaces/products.res';

@Injectable({
  providedIn: 'root',
})
export class UploadService implements UploadApi {
  private readonly _httpClient = inject(HttpClient);

  uploadImage(file: File, context?: HttpContext): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);

    return this._httpClient.post<UploadResponse>(ProductsEndPoint.UPLOAD, formData, { context });
  }
}