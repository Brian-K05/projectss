import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-cta-section',
  templateUrl: './cta-section.component.html',
  styleUrls: ['./cta-section.component.scss']
})
export class CtaSectionComponent {
  @Input() title: string = 'Ready to find your property?';
  @Input() subtitle: string = 'Join thousands of satisfied tenants and landlords';
  @Input() buttonText: string = 'Get Started';
  @Input() buttonRoute: string = '/auth/register';
  @Input() variant: 'primary' | 'secondary' = 'primary';

  constructor(
    private router: Router,
    public authService: AuthService
  ) {}

  onButtonClick(): void {
    if (this.authService.isAuthenticated()) {
      const user = this.authService.getUser();
      if (user?.role === 'landlord') {
        this.router.navigate(['/landlord/properties']);
      } else if (user?.role === 'tenant') {
        this.router.navigate(['/properties']);
      } else {
        this.router.navigate(['/']);
      }
    } else {
      this.router.navigate([this.buttonRoute]);
    }
  }
}

