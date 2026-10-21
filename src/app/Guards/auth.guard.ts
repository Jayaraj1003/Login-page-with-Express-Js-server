import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../Services/auth.service';

/** Allows any signed-in user (admin or user). */
export const authenticatedGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService).currentUser ? true : router.createUrlTree(['/login']);
};

/** Allows only users with the 'admin' role. */
export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const user = inject(AuthService).currentUser;

  if (user?.role === 'admin') {
    return true;
  }

  return router.createUrlTree([user ? '/home' : '/login']);
};

/** Allows guests only; redirects already signed-in users to their landing page. */
export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const user = inject(AuthService).currentUser;

  if (user) {
    return router.createUrlTree([user.role === 'admin' ? '/admin/dashboard' : '/home']);
  }

  return true;
};
