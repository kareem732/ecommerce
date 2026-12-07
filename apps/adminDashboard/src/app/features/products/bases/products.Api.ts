import { HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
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

export default abstract class ProductsApi {
  abstract getProducts(query?: ProductsQuery, context?: HttpContext): Observable<ProductsResponse>;

  abstract getDeletedProducts(
    query?: DeletedProductsQuery,
    context?: HttpContext,
  ): Observable<ProductsResponse>;

  abstract getProductById(id: string, context?: HttpContext): Observable<ProductDetailResponse>;

  abstract createProduct(
    body: CreateProductBody,
    context?: HttpContext,
  ): Observable<ProductResponse>;

  abstract updateProduct(
    id: string,
    body: UpdateProductBody,
    context?: HttpContext,
  ): Observable<ProductResponse>;

  abstract deleteProduct(id: string, context?: HttpContext): Observable<MessageResponse>;

  abstract restoreProduct(id: string, context?: HttpContext): Observable<ProductResponse>;
}
