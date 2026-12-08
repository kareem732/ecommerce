import { HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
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

export default abstract class OccasionsApi {
  abstract getOccasions(
    query?: OccasionsQuery,
    context?: HttpContext,
  ): Observable<OccasionsResponse>;

  abstract getOccasionById(id: string, context?: HttpContext): Observable<OccasionDetailResponse>;

  abstract getProductCount(occasionId: string, context?: HttpContext): Observable<number>;

  abstract createOccasion(
    body: CreateOccasionBody,
    context?: HttpContext,
  ): Observable<OccasionResponse>;

  abstract updateOccasion(
    id: string,
    body: UpdateOccasionBody,
    context?: HttpContext,
  ): Observable<OccasionResponse>;

  abstract deleteOccasion(id: string, context?: HttpContext): Observable<MessageResponse>;
}
