import { provideHttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { LanguageService, provideI18n } from '@org/shared-i18n';
import { i18nConfig } from '../i18n.config';
import { Route } from '@angular/router';
import { AdminLayout } from '../layout/admin-layout';
import { AdminRoute, CHANGE_PASSWORD_ROUTE } from '../layout/admin-nav';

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
      { path: AdminRoute.Categories, children: [] },
      { path: AdminRoute.Occasions, children: [] },
      {
        path: AdminRoute.Products,
        loadComponent: () => import('../features/products/products').then((m) => m.Products),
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
];

export const remoteRoutes: Route[] = [
  {
    path: '',
    providers: [provideHttpClient(), provideI18n(i18nConfig)],
    resolve: { language: () => inject(LanguageService).initialize() },
    children: localRoutes,
  },
];
