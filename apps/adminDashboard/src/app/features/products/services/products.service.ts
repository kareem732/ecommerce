import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import ProductsApi from '../bases/products.Api';
import ProductsEndPoint from '../enums/end-points';
import {
  CreateProductBody,
  DeletedProductsQuery,
  ProductsQuery,
  UpdateProductBody,
} from '../interfaces/products.req';
import {
  MessageResponse,
  ProductDetailResponse,
  ProductResponse,
  ProductsResponse,
} from '../interfaces/products.res';

@Injectable({
  providedIn: 'root',
})
export class ProductsService implements ProductsApi {
  private readonly _httpClient = inject(HttpClient);

  getProducts(query: ProductsQuery = {}, context?: HttpContext): Observable<ProductsResponse> {
    return this._httpClient.get<ProductsResponse>(ProductsEndPoint.PRODUCTS, {
      context,
      params: this.buildParams(query),
    });
  }

  getDeletedProducts(
    query: DeletedProductsQuery = {},
    context?: HttpContext,
  ): Observable<ProductsResponse> {
    return this._httpClient.get<ProductsResponse>(ProductsEndPoint.DELETED, {
      context,
      params: this.buildParams(query),
    });
  }

  getProductById(id: string, context?: HttpContext): Observable<ProductDetailResponse> {
    return this._httpClient.get<ProductDetailResponse>(ProductsEndPoint.byId(id), { context });
  }

  createProduct(body: CreateProductBody, context?: HttpContext): Observable<ProductResponse> {
    return this._httpClient.post<ProductResponse>(ProductsEndPoint.PRODUCTS, body, { context });
  }

  updateProduct(
    id: string,
    body: UpdateProductBody,
    context?: HttpContext,
  ): Observable<ProductResponse> {
    return this._httpClient.patch<ProductResponse>(ProductsEndPoint.byId(id), body, { context });
  }

  deleteProduct(id: string, context?: HttpContext): Observable<MessageResponse> {
    return this._httpClient.delete<MessageResponse>(ProductsEndPoint.byId(id), { context });
  }

  restoreProduct(id: string, context?: HttpContext): Observable<ProductResponse> {
    return this._httpClient.post<ProductResponse>(ProductsEndPoint.restore(id), {}, { context });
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