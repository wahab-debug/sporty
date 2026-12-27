import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../service/auth.service';

/**
 * Lets a user with one of the given roles in; without roles every logged-in user may enter.
 * This only decides which pages are shown. The server checks every request again.
 */
export function requireLogin(...roles: string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
    if (roles.length === 0 || roles.includes(auth.getUserRole())) return true;
    inject(ToastrService).warning('You do not have access to this page.');
    return router.createUrlTree(['/']);
  };
}
