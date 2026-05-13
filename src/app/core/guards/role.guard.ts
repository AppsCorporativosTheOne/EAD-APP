import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Exige JWT válido e um dos perfis informados (`ead_role` no token / storage). */
export function roleGuard(allowed: readonly string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/entrada']);
    }
    const role = auth.eadRole();
    if (role && allowed.includes(role)) {
      return true;
    }
    return router.createUrlTree(['/painel']);
  };
}
