import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService, Property, RentalRequest, Bid } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-landlord-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  properties: Property[] = [];
  rentalRequests: RentalRequest[] = [];
  bids: Bid[] = [];
  loading = false;
  currentView: 'dashboard' | 'properties' | 'rental-requests' | 'bids' = 'dashboard';
  private routerSubscription?: Subscription;

  constructor(
    private apiService: ApiService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLandlordApproved()) {
      return;
    }

    // Load initial view
    this.updateView();

    // Subscribe to route changes to reload data when navigating back
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        // Only reload if we're navigating to a landlord route
        if (event.url.startsWith('/landlord')) {
          this.updateView();
        }
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  private updateView(): void {
    // Determine current view based on route
    const url = this.router.url;
    if (url.includes('/properties') && !url.includes('/edit') && !url.includes('/new')) {
      this.currentView = 'properties';
      this.loadProperties();
    } else if (url.includes('/rental-requests')) {
      this.currentView = 'rental-requests';
      this.loadRentalRequests();
    } else if (url.includes('/bids')) {
      this.currentView = 'bids';
      this.loadBids();
    } else if (url.includes('/dashboard') || url === '/landlord' || url === '/landlord/') {
      this.currentView = 'dashboard';
      this.loadProperties();
    }
  }

  loadProperties(): void {
    this.loading = true;
    this.apiService.getLandlordProperties().subscribe({
      next: (properties) => {
        this.properties = properties;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadRentalRequests(): void {
    this.loading = true;
    this.apiService.getLandlordRentalRequests().subscribe({
      next: (requests) => {
        this.rentalRequests = requests;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadBids(): void {
    this.loading = true;
    this.apiService.getLandlordBids().subscribe({
      next: (bids) => {
        this.bids = bids;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  respondToRequest(id: number, action: 'accept' | 'reject', reason?: string): void {
    this.apiService.respondToRentalRequest(id, action, reason).subscribe({
      next: () => {
        this.loadRentalRequests();
      }
    });
  }

  respondToBid(id: number, action: 'accept' | 'reject', reason?: string): void {
    this.apiService.respondToBid(id, action, reason).subscribe({
      next: () => {
        this.loadBids();
      }
    });
  }

  deleteProperty(id: number): void {
    if (confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      this.loading = true;
      this.apiService.deleteProperty(id).subscribe({
        next: () => {
          this.loadProperties();
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          alert('Failed to delete property');
        }
      });
    }
  }
}

