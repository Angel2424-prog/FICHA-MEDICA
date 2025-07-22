import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { routes } from './app.routes';
import { ItopApiInterceptor } from './interceptors/itop-api.interceptor';

/**
 * Custom configuration for our HTTP interceptor
 * to ensure no auth_user/auth_pwd parameters are added
 */
const HTTP_AUTH_CONFIG = 'HTTP_AUTH_CONFIG';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    importProvidersFrom(
      HttpClientModule,
      FormsModule,
      ReactiveFormsModule
    ),
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ItopApiInterceptor,
      multi: true
    },
    // Custom configuration to prevent auth_user/auth_pwd
    {
      provide: HTTP_AUTH_CONFIG,
      useValue: { ensureNoAuthUserParams: true }
    },
    provideAnimations()
  ]
}; 