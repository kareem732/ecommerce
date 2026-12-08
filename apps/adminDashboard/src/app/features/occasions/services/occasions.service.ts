import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { skipErrorNotification, skipSuccessNotification } from '@org/auth-service';
import { map, Observable } from 'rxjs';
import OccasionsApi from '../bases/occasions.Api';
import OccasionsEndPoint from '../enums/end-points';
import {
  CreateOccasionBody,
  OccasionsQuery,
  UpdateOccasionBody,
} from '../interfaces/occasions.req';
import {
  MessageResponse,
  OccasionDetailResponse,
  OccasionResponse,
  OccasionsResponse,
} from '../interfaces/occasions.res';

@Injectable({
  providedIn: 'root',
})
export class OccasionsService implements OccasionsApi {
  private readonly _httpClient = inject(HttpClient);

  getOccasions(query: OccasionsQuery = {}, context?: HttpContext): Observable<OccasionsResponse> {
    return this._httpClient.get<OccasionsResponse>(OccasionsEndPoint.OCCASIONS, {
      context,
      params: this.buildParams(query),
    });
  }

  getOccasionById(id: string, context?: HttpContext): Observable<OccasionDetailResponse> {
    return this._httpClient.get<OccasionDetailResponse>(OccasionsEndPoint.byId(id), { context });
  }

  getProductCount(
    occasionId: string,
    context: HttpContext = skipErrorNotification(),
  ): Observable<number> {
    return this._httpClient
      .get<{ payload: { metadata: { total: number } } }>(OccasionsEndPoint.PRODUCTS, {
        context,
        params: new HttpParams().set('occasionId', occasionId).set('limit', '1'),
      })
      .pipe(map((response) => response.payload.metadata.total));
  }

  createOccasion(
    body: CreateOccasionBody,
    context: HttpContext = skipSuccessNotification(),
  ): Observable<OccasionResponse> {
    return this._httpClient.post<OccasionResponse>(OccasionsEndPoint.OCCASIONS, body, { context });
  }

  updateOccasion(
    id: string,
    body: UpdateOccasionBody,
    context: HttpContext = skipSuccessNotification(),
  ): Observable<OccasionResponse> {
    return this._httpClient.patch<OccasionResponse>(OccasionsEndPoint.byId(id), body, { context });
  }

  deleteOccasion(
    id: string,
    context: HttpContext = skipSuccessNotification(),
  ): Observable<MessageResponse> {
    return this._httpClient.delete<MessageResponse>(OccasionsEndPoint.byId(id), { context });
  }

  private buildParams(query: object): HttpParams {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return params;
  }
}
