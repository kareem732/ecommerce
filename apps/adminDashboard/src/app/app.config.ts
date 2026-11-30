import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { LanguageService, provideI18n } from '@org/shared-i18n';
import { i18nConfig } from './i18n.config';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { authInterceptor, errorInterceptor, provideAuth } from '@org/auth-service';
import { environment } from '../environments/environment';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideI18n(i18nConfig),
    provideAppInitializer(() => inject(LanguageService).initialize()),
    // Needed when running standalone; inside the shell, auth comes from the shell root.
    provideAuth({ apiUrl: environment.apiUrl, includeHttpClient: false }),
    provideRouter(appRoutes),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          cssLayer: {
            name: 'primeng',
            order: 'theme, base, primeng, components, utilities',
          },
        },
      },
    }),
  ],
};
