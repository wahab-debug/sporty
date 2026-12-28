import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, timeout, TimeoutError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../service/auth.service';

// A free host may need half a minute to start the server. Changes can hold photos from a slow phone,
// and stopping one too early leaves the user in doubt whether it was saved.
const READ_TIMEOUT = 45_000;
const CHANGE_TIMEOUT = 120_000;

/**
 * Lets the browser send the login cookie to our own API, and returns to the login page when the login
 * is no longer valid. The server refuses changes without the extra header, which other websites cannot send.
 * A request without an answer is stopped, so no page waits forever.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!req.url.startsWith(environment.apiBaseUrl)) return next(req);

  const isRead = req.method === 'GET';
  return next(req.clone({ withCredentials: true, setHeaders: { 'X-Requested-With': 'sporty' } })).pipe(
    timeout(isRead ? READ_TIMEOUT : CHANGE_TIMEOUT),
    catchError((err) => {
      if (err instanceof TimeoutError) {
        const Message = isRead
          ? 'The server took too long to answer. Please try again.'
          : 'The server took too long to answer. Check whether your change was saved before you try again.';
        return throwError(() => new HttpErrorResponse({ status: 408, url: req.url, error: { Message } }));
      }
      if (err.status === 401 && auth.isLoggedIn()) {
        auth.forget();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    }),
  );
};
