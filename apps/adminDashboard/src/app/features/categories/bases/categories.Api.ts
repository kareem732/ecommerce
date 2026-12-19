import { HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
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

export default abstract class CategoriesApi {
  abstract getCategories(
    query?: CategoriesQuery,
    context?: HttpContext,
  ): Observable<CategoriesResponse>;

  abstract getCategoryById(id: string, context?: HttpContext): Observable<CategoryResponse>;

  abstract createCategory(
    body: CreateCategoryBody,
    context?: HttpContext,
  ): Observable<CategoryResponse>;

  abstract updateCategory(
    id: string,
    body: UpdateCategoryBody,
    context?: HttpContext,
  ): Observable<CategoryResponse>;

  abstract deleteCategory(id: string, context?: HttpContext): Observable<MessageResponse>;
}
