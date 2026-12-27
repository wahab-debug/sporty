import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../service/auth.service';

/**
 * Lets the browser send the login cookie to our own API, and returns to the login page when the login
 * is no longer valid. The server refuses changes without the extra header, which other websites cannot send.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!req.url.startsWith(environment.apiBaseUrl)) return next(req);

  return next(req.clone({ withCredentials: true, setHeaders: { 'X-Requested-With': 'sporty' } })).pipe(
    catchError((err) => {
      if (err.status === 401 && auth.isLoggedIn()) {
        auth.forget();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    }),
  );
};
