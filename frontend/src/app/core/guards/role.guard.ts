import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRole = route.data['role'] as string;
    const user = this.authService.getUser();

    if (!user) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    if (requiredRole === 'admin' && !this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return false;
    }

    if (requiredRole === 'landlord' && !this.authService.isLandlord()) {
      this.router.navigate(['/']);
      return false;
    }

    if (requiredRole === 'tenant' && !this.authService.isTenant()) {
      this.router.navigate(['/']);
      return false;
    }

    return true;
  }
}

