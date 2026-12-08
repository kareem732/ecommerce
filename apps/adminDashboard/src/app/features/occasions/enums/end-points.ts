import { environment } from '../../../../environments/environment';

export default class OccasionsEndPoint {
  static readonly OCCASIONS = `${environment.apiUrl}/api/occasions`;
  static readonly PRODUCTS = `${environment.apiUrl}/api/products`;
  static readonly UPLOAD = `${environment.apiUrl}/api/upload`;

  static byId(id: string): string {
    return `${OccasionsEndPoint.OCCASIONS}/${id}`;
  }
}
