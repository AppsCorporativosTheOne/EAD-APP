import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

const KEY = 'ead_onboarding_done';

export const onboardingGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (typeof localStorage === 'undefined') {
    return true;
  }
  if (localStorage.getItem(KEY) === '1') {
    return router.createUrlTree(['/entrada']);
  }
  return true;
};
