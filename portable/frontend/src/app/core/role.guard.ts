import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { parseJwt } from '../shared/jwt.util';

export const roleGuard = (allowed: string[]): CanActivateFn => {
  return () => {
    const router = inject(Router);
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.navigate(['/login']);
      return false;
    }
    const payload: any = parseJwt(token);
    const role = payload?.role;
    if (!role || !allowed.includes(role)) {
      router.navigate(['/projects']);
      return false;
    }
    return true;
  };
};
