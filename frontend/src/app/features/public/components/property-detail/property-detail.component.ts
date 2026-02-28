import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Property } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-property-detail',
  templateUrl: './property-detail.component.html',
  styleUrls: ['./property-detail.component.scss']
})
export class PropertyDetailComponent implements OnInit {
  property!: Property;
  loading = true;
  selectedImageIndex = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProperty(+id);
    }
  }

  loadProperty(id: number): void {
    this.apiService.getProperty(id).subscribe({
      next: (property) => {
        this.property = property;
        this.loading = false;
      },
      error: () => {
        this.router.navigate(['/']);
      }
    });
  }

  getImageUrl(imagePath: string, imageUrl?: string): string {
    if (imageUrl) {
      return imageUrl;
    }
    if (imagePath) {
      return `http://localhost:8000/storage/${imagePath}`;
    }
    return 'assets/placeholder-property.svg';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0
    }).format(price);
  }

  submitRentalRequest(): void {
    this.apiService.submitRentalRequest(this.property.id).subscribe({
      next: () => {
        alert('Rental request submitted successfully!');
        this.router.navigate(['/tenant/dashboard']);
      },
      error: (error) => {
        alert(error.message || 'Failed to submit rental request');
      }
    });
  }

  placeBid(): void {
    const amount = prompt('Enter your bid amount:');
    if (amount && parseFloat(amount) >= this.property.price) {
      this.apiService.placeBid(this.property.id, parseFloat(amount)).subscribe({
        next: () => {
          alert('Bid placed successfully!');
          this.router.navigate(['/tenant/dashboard']);
        },
        error: (error) => {
          alert(error.message || 'Failed to place bid');
        }
      });
    } else if (amount) {
      alert('Bid amount must be at least the property price');
    }
  }
}

