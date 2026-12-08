import { environment } from '../../../../environments/environment';

export default class CategoriesEndPoint {
  static readonly CATEGORIES = `${environment.apiUrl}/api/categories`;

  static byId(id: string): string {
    return `${CategoriesEndPoint.CATEGORIES}/${id}`;
  }
}
