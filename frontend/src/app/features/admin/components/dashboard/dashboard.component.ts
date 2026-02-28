import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  pendingLandlords: any[] = [];
  allLandlords: any[] = [];
  allUsers: any[] = [];
  allProperties: any[] = [];
  allRentalRequests: any[] = [];
  allBids: any[] = [];
  reports: any = {};
  loading = false;
  currentView: 'dashboard' | 'landlords' | 'users' | 'properties' | 'requests' | 'bids' | 'reports' = 'dashboard';

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Determine current view based on route
    const url = this.router.url;
    if (url.includes('/landlords')) {
      this.currentView = 'landlords';
      this.loadAllLandlords();
    } else if (url.includes('/users')) {
      this.currentView = 'users';
      this.loadAllUsers();
    } else if (url.includes('/properties')) {
      this.currentView = 'properties';
      this.loadAllProperties();
    } else if (url.includes('/requests')) {
      this.currentView = 'requests';
      this.loadAllRentalRequests();
    } else if (url.includes('/bids')) {
      this.currentView = 'bids';
      this.loadAllBids();
    } else if (url.includes('/reports')) {
      this.currentView = 'reports';
      this.loadReports();
    } else {
      this.currentView = 'dashboard';
      this.loadPendingLandlords();
      this.loadReports();
    }
  }

  loadPendingLandlords(): void {
    this.apiService.getPendingLandlords().subscribe({
      next: (landlords) => {
        this.pendingLandlords = landlords;
      }
    });
  }

  loadReports(): void {
    this.apiService.getLandlordsReport().subscribe({
      next: (report) => {
        this.reports.landlords = report;
      }
    });
    this.apiService.getPropertiesReport().subscribe({
      next: (report) => {
        this.reports.properties = report;
      }
    });
  }

  approveLandlord(id: number): void {
    this.apiService.approveLandlord(id).subscribe({
      next: () => {
        this.loadPendingLandlords();
        this.loadReports();
      }
    });
  }

  rejectLandlord(id: number, reason: string): void {
    this.apiService.rejectLandlord(id, reason).subscribe({
      next: () => {
        this.loadPendingLandlords();
        this.loadAllLandlords();
        this.loadReports();
      }
    });
  }

  loadAllLandlords(): void {
    this.loading = true;
    this.apiService.getAllLandlords().subscribe({
      next: (landlords) => {
        this.allLandlords = landlords;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAllUsers(): void {
    this.loading = true;
    this.apiService.getAllUsers().subscribe({
      next: (users) => {
        this.allUsers = users;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAllProperties(): void {
    this.loading = true;
    this.apiService.getAllProperties().subscribe({
      next: (properties) => {
        this.allProperties = properties;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAllRentalRequests(): void {
    this.loading = true;
    this.apiService.getAllRentalRequests().subscribe({
      next: (requests) => {
        this.allRentalRequests = requests;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAllBids(): void {
    this.loading = true;
    this.apiService.getAllBids().subscribe({
      next: (bids) => {
        this.allBids = bids;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.apiService.deleteUser(id).subscribe({
        next: () => {
          this.loadAllUsers();
        }
      });
    }
  }

  deleteAdminProperty(id: number): void {
    if (confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      this.apiService.deleteAdminProperty(id).subscribe({
        next: () => {
          this.loadAllProperties();
          this.loadReports();
        }
      });
    }
  }
}

