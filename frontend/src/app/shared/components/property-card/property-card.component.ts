import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Property } from '../../../core/services/api.service';

@Component({
  selector: 'app-property-card',
  templateUrl: './property-card.component.html',
  styleUrls: ['./property-card.component.scss']
})
export class PropertyCardComponent {
  @Input() property!: Property;

  constructor(private router: Router) {}

  viewDetails(): void {
    this.router.navigate(['/properties', this.property.id]);
  }

  getImageUrl(): string {
    if (this.property.images && this.property.images.length > 0) {
      const firstImage = this.property.images[0];
      // Use image_url from backend if available, otherwise construct URL from image_path
      if (firstImage.image_url) {
        return firstImage.image_url;
      }
      if (firstImage.image_path) {
        return `http://localhost:8000/storage/${firstImage.image_path}`;
      }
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
}

