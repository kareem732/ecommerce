import { environment } from '../../../../environments/environment';

export default class AccountEndPoint {
  static readonly CHANGE_PASSWORD = `${environment.apiUrl}/api/users/change-password`;
}
