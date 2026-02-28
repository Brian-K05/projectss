import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

export interface SearchFilters {
  type: string;
  city: string;
  address: string;
  min_price: number | null;
  max_price: number | null;
}

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent {
  searchForm: FormGroup;
  @Output() search = new EventEmitter<SearchFilters>();

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      type: [''],
      city: [''],
      address: [''],
      min_price: [null],
      max_price: [null]
    });
  }

  onSearch(): void {
    const filters: SearchFilters = {
      type: this.searchForm.value.type || '',
      city: this.searchForm.value.city || '',
      address: this.searchForm.value.address || '',
      min_price: this.searchForm.value.min_price || null,
      max_price: this.searchForm.value.max_price || null
    };

    // Navigate to properties page with query params
    const queryParams: any = {};
    if (filters.type) queryParams.type = filters.type;
    if (filters.city) queryParams.city = filters.city;
    if (filters.address) queryParams.address = filters.address;
    if (filters.min_price) queryParams.min_price = filters.min_price;
    if (filters.max_price) queryParams.max_price = filters.max_price;

    this.router.navigate(['/properties'], { queryParams });
    this.search.emit(filters);
  }
}

