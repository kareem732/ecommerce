import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import CategoriesApi from '../bases/categories.Api';
import CategoriesEndPoint from '../enums/end-points';
import {
  CategoriesQuery,
  CreateCategoryBody,
  UpdateCategoryBody,
} from '../interfaces/categories.req';
import {
  CategoriesResponse,
  CategoryResponse,
  MessageResponse,
} from '../interfaces/categories.res';

@Injectable({
  providedIn: 'root',
})
export class CategoriesService implements CategoriesApi {
  private readonly _httpClient = inject(HttpClient);

  getCategories(query: CategoriesQuery = {}, context?: HttpContext): Observable<CategoriesResponse> {
    return this._httpClient.get<CategoriesResponse>(CategoriesEndPoint.CATEGORIES, {
      context,
      params: this.buildParams(query),
    });
  }

  getCategoryById(id: string, context?: HttpContext): Observable<CategoryResponse> {
    return this._httpClient.get<CategoryResponse>(CategoriesEndPoint.byId(id), { context });
  }

  createCategory(body: CreateCategoryBody, context?: HttpContext): Observable<CategoryResponse> {
    return this._httpClient.post<CategoryResponse>(CategoriesEndPoint.CATEGORIES, body, {
      context,
    });
  }

  updateCategory(
    id: string,
    body: UpdateCategoryBody,
    context?: HttpContext,
  ): Observable<CategoryResponse> {
    return this._httpClient.patch<CategoryResponse>(CategoriesEndPoint.byId(id), body, {
      context,
    });
  }

  deleteCategory(id: string, context?: HttpContext): Observable<MessageResponse> {
    return this._httpClient.delete<MessageResponse>(CategoriesEndPoint.byId(id), { context });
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
