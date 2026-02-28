import { Component, Input } from '@angular/core';

export interface Testimonial {
  id: number;
  userName: string;
  userRole: 'tenant' | 'landlord';
  userPhoto?: string;
  rating: number;
  comment: string;
  propertyTitle?: string;
}

@Component({
  selector: 'app-testimonials',
  templateUrl: './testimonials.component.html',
  styleUrls: ['./testimonials.component.scss']
})
export class TestimonialsComponent {
  @Input() testimonials: Testimonial[] = [];

  getStars(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < rating);
  }
}

