import { environment } from '../../../../environments/environment';

export default class ProductsEndPoint {
  static readonly PRODUCTS = `${environment.apiUrl}/api/products`;
  static readonly DELETED = `${environment.apiUrl}/api/products/deleted`;
  static readonly UPLOAD = `${environment.apiUrl}/api/upload`;
  static readonly CATEGORIES = `${environment.apiUrl}/api/categories`;
  static readonly OCCASIONS = `${environment.apiUrl}/api/occasions`;

  static byId(id: string): string {
    return `${ProductsEndPoint.PRODUCTS}/${id}`;
  }

  static restore(id: string): string {
    return `${ProductsEndPoint.PRODUCTS}/${id}/restore`;
  }
}
