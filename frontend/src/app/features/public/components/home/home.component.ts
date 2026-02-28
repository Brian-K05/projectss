import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../../core/services/api.service';
import { Property } from '../../../../core/services/api.service';
import { Statistics } from '../../../../shared/components/statistics/statistics.component';
import { Testimonial } from '../../../../shared/components/testimonials/testimonials.component';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  featuredProperties: Property[] = [];
  loading = true;
  statistics: Statistics = {
    totalProperties: 0,
    activeLandlords: 0,
    happyTenants: 0,
    propertiesRented: 0,
    propertiesSold: 0
  };
  testimonials: Testimonial[] = [];

  constructor(
    private apiService: ApiService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedProperties();
    this.loadStatistics();
    this.loadTestimonials();
  }

  loadFeaturedProperties(): void {
    this.apiService.getProperties({ page: 1 }).subscribe({
      next: (response) => {
        this.featuredProperties = response.data?.slice(0, 8) || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadStatistics(): void {
    this.apiService.getStatistics().subscribe({
      next: (stats) => {
        this.statistics = stats;
      },
      error: () => {
        // Use default values if API fails
        this.statistics = {
          totalProperties: 150,
          activeLandlords: 45,
          happyTenants: 320,
          propertiesRented: 89,
          propertiesSold: 12
        };
      }
    });
  }

  loadTestimonials(): void {
    this.apiService.getTestimonials().subscribe({
      next: (testimonials) => {
        this.testimonials = testimonials;
      },
      error: () => {
        // Use mock data if API fails
        this.testimonials = [
          {
            id: 1,
            userName: 'Maria Santos',
            userRole: 'tenant',
            rating: 5,
            comment: 'Found my dream apartment in just a week! The process was smooth and the landlord was very responsive.',
            propertyTitle: '2BR Apartment in Makati'
          },
          {
            id: 2,
            userName: 'John Dela Cruz',
            userRole: 'landlord',
            rating: 5,
            comment: 'This platform made it so easy to list and manage my properties. Great tenants and excellent service!',
            propertyTitle: 'Property Owner'
          },
          {
            id: 3,
            userName: 'Sarah Garcia',
            userRole: 'tenant',
            rating: 5,
            comment: 'The bidding system is fantastic! I got a great deal on my new home. Highly recommend!',
            propertyTitle: '3BR House in Quezon City'
          }
        ];
      }
    });
  }
}

