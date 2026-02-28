import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Property Rental Management';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Redirect admin users away from public routes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      // If admin is logged in and tries to access public routes, redirect to admin dashboard
      if (this.authService.isAuthenticated() && this.authService.isAdmin()) {
        const publicRoutes = ['/', '/properties', '/about', '/contact'];
        if (publicRoutes.some(route => url.startsWith(route) && !url.startsWith('/admin') && !url.startsWith('/auth'))) {
          this.router.navigate(['/admin/dashboard']);
        }
      }
    });
  }
}

