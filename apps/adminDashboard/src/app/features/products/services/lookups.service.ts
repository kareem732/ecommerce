import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import ProductsEndPoint from '../enums/end-points';
import { LookupItem, LookupsResponse } from '../interfaces/lookups.res';
import { LOOKUP_PAGE_SIZE } from '../products.constants';

@Injectable({
  providedIn: 'root',
})
export class LookupsService {
  private readonly _httpClient = inject(HttpClient);

  getAllCategories(context?: HttpContext): Observable<LookupItem[]> {
    return this.fetchAll(ProductsEndPoint.CATEGORIES, context);
  }

  getAllOccasions(context?: HttpContext): Observable<LookupItem[]> {
    return this.fetchAll(ProductsEndPoint.OCCASIONS, context);
  }

  private fetchAll(url: string, context?: HttpContext): Observable<LookupItem[]> {
    const page = (n: number) =>
      this._httpClient.get<LookupsResponse>(url, {
        context,
        params: new HttpParams().set('page', String(n)).set('limit', String(LOOKUP_PAGE_SIZE)),
      });

    return page(1).pipe(
      switchMap((first) => {
        const { totalPages } = first.payload.metadata;
        if (totalPages <= 1) return of(first.payload.data);

        const rest = Array.from({ length: totalPages - 1 }, (_, i) => page(i + 2));
        return forkJoin(rest).pipe(
          map((pages) => [first.payload.data, ...pages.map((p) => p.payload.data)].flat()),
        );
      }),
    );
  }
}
