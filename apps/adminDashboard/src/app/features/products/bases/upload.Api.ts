import { HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UploadResponse } from '../interfaces/products.res';

export default abstract class UploadApi {
  abstract uploadImage(file: File, context?: HttpContext): Observable<UploadResponse>;
}
