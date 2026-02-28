import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService, User } from '../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  user$: Observable<User | null>;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    // Initialize user$ after authService is injected
    this.user$ = this.authService.currentUser$;
  }

  ngOnInit(): void {}

  logout(): void {
    this.authService.logout();
  }

  getDashboardRoute(): string {
    const user = this.authService.getUser();
    if (!user) return '/';
    
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'landlord':
        return '/landlord/dashboard';
      case 'tenant':
        return '/tenant/dashboard';
      default:
        return '/';
    }
  }
}

