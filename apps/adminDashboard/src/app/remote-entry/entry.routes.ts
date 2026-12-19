import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Dialog } from '@angular/cdk/dialog';
import { inject } from '@angular/core';
import { LanguageService, provideI18n } from '@org/shared-i18n';
import { i18nConfig } from '../i18n.config';
import { Route } from '@angular/router';
import { AdminLayout } from '../layout/admin-layout';
import { AdminRoute, CHANGE_PASSWORD_ROUTE, PROFILE_ROUTE } from '../layout/admin-nav';
import { authInterceptor, errorInterceptor } from '@org/auth-service';

export const localRoutes: Route[] = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: AdminRoute.Overview },
      // Pages are not built yet; these empty routes only make the sidebar links navigable.
      {
        path: AdminRoute.Overview,
        loadComponent: () => import('../overview/overview').then((m) => m.Overview),
      },
      {
        path: "404",
        loadComponent: () => import('../error-pages/page404/page404').then((m) => m.Page404),
      },
      {
        path: "500",
        loadComponent: () => import('../error-pages/page500/page500').then((m) => m.Page500),
      },
      { path: AdminRoute.Categories,
            children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () => import('../features/categories/categories').then((m) => m.Categories),
          },
          {
            path: 'add',
            loadComponent: () =>
              import('../features/categories/components/add-category/add-category').then(
                (m) => m.AddCategory,
              ),
          },
          {
            path: ':id/edit',
            loadComponent: () =>
              import('../features/categories/components/edit-category/edit-category').then(
                (m) => m.EditCategory,
              ),
          },
        ],
      },
      { path: AdminRoute.Occasions, children: [] },
      {
  path: AdminRoute.Products,
  children: [
    {
      path: '',
      pathMatch: 'full',
      loadComponent: () => import('../features/products/products').then((m) => m.Products),
    },
    {
      path: 'add',
      loadComponent: () =>
        import('../features/products/components/add-product/add-product').then((m) => m.AddProduct),
    },
    {
      path: ':id/edit',
      loadComponent: () =>
        import('../features/products/components/edit-product/edit-product').then((m) => m.EditProduct),
    },
  ],
},
      {
        path: PROFILE_ROUTE,
        pathMatch: 'full',
        loadComponent: () => import('../features/account/pages/profile/profile').then((m) => m.Profile),
      },
      {
        path: CHANGE_PASSWORD_ROUTE,
        loadComponent: () =>
          import('../features/account/pages/change-password/change-password').then(
            (m) => m.ChangePassword,
          ),
      },
    ],
  },
  {
    path: '401',
    loadComponent: () => import('../error-pages/page401/page401').then((m) => m.Page401),
  },
];

export const remoteRoutes: Route[] = [
  {
    path: '',
    providers: [
      provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
      provideI18n(i18nConfig),
    ],
    resolve: { language: () => inject(LanguageService).initialize() },
    children: localRoutes,
  },
];
