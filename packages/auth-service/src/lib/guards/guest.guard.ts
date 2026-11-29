import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AUTH_CONFIG, DEFAULT_AUTH_CONFIG } from '../config/auth.config';
import { readAuthSnapshot } from '../utils/cookie-auth';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const config = inject(AUTH_CONFIG, { optional: true }) ?? DEFAULT_AUTH_CONFIG;

  return readAuthSnapshot(config.tokenCookieName).loggedIn
    ? router.createUrlTree([config.homeRoute])
    : true;
};
