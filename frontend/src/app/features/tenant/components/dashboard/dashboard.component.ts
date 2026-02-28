import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, RentalRequest, Bid } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-tenant-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  requests: RentalRequest[] = [];
  bids: Bid[] = [];
  loading = false;
  currentView: 'dashboard' | 'requests' | 'bids' = 'dashboard';
  hasLandlordApplication = false;
  landlordApplicationStatus: 'pending' | 'approved' | 'rejected' | null = null;
  checkingApplicationStatus = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    // Determine current view based on route
    const url = this.router.url;
    if (url.includes('/requests')) {
      this.currentView = 'requests';
      this.loadRequests();
    } else if (url.includes('/bids')) {
      this.currentView = 'bids';
      this.loadBids();
    } else {
      this.currentView = 'dashboard';
      this.loadData();
    }

    // Check landlord application status if user is tenant
    if (this.authService.isTenant()) {
      this.checkLandlordApplicationStatus();
    }
  }

  checkLandlordApplicationStatus(): void {
    this.checkingApplicationStatus = true;
    this.apiService.getLandlordApplicationStatus().subscribe({
      next: (response) => {
        this.checkingApplicationStatus = false;
        this.hasLandlordApplication = response.has_application;
        this.landlordApplicationStatus = response.status || null;
      },
      error: () => {
        this.checkingApplicationStatus = false;
      }
    });
  }

  goToBecomeLandlord(): void {
    this.router.navigate(['/tenant/become-landlord']);
  }

  loadData(): void {
    this.loading = true;
    this.loadRequests();
    this.loadBids();
  }

  loadRequests(): void {
    this.loading = true;
    this.apiService.getMyRequests().subscribe({
      next: (requests) => {
        this.requests = requests;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadBids(): void {
    this.apiService.getMyBids().subscribe({
      next: (bids) => {
        this.bids = bids;
        if (this.currentView === 'bids') {
          this.loading = false;
        }
      },
      error: () => {
        if (this.currentView === 'bids') {
          this.loading = false;
        }
      }
    });
  }

  cancelRequest(id: number): void {
    if (confirm('Are you sure you want to cancel this rental request?')) {
      this.apiService.cancelRentalRequest(id).subscribe({
        next: () => {
          this.loadRequests();
        }
      });
    }
  }

  withdrawBid(id: number): void {
    if (confirm('Are you sure you want to withdraw this bid?')) {
      this.apiService.withdrawBid(id).subscribe({
        next: () => {
          this.loadBids();
        }
      });
    }
  }
}

