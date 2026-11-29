import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AUTH_CONFIG, DEFAULT_AUTH_CONFIG } from '../config/auth.config';
import { readAuthSnapshot } from '../utils/cookie-auth';
 
export const adminGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const config = inject(AUTH_CONFIG, { optional: true }) ?? DEFAULT_AUTH_CONFIG;

  const auth = readAuthSnapshot(config.tokenCookieName);

  console.log('[adminGuard]', { url: state.url, ...auth });

  if (!auth.loggedIn) {
    return router.createUrlTree([config.loginRoute], { queryParams: { returnUrl: state.url } });
  }
  return auth.isAdmin ? true : router.createUrlTree([config.unauthorizedRoute]);
};
