import { Route } from '@angular/router';
import { adminGuard } from '@org/auth-service';

export const appRoutes: Route[] = [
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/admin-login').then((m) => m.AdminLogin),
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./error-pages/page401/page401').then((m) => m.Page401),
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./remote-entry/entry.routes').then((m) => m.localRoutes),
  },
];
