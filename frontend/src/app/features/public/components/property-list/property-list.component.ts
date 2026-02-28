import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Property } from '../../../../core/services/api.service';

type SortOption = 'newest' | 'price_low' | 'price_high';
type ViewMode = 'grid' | 'list';

@Component({
  selector: 'app-property-list',
  templateUrl: './property-list.component.html',
  styleUrls: ['./property-list.component.scss']
})
export class PropertyListComponent implements OnInit {
  properties: Property[] = [];
  filteredProperties: Property[] = [];
  loading = true;
  viewMode: ViewMode = 'grid';
  sortOption: SortOption = 'newest';
  
  filters = {
    type: '',
    city: '',
    address: '',
    min_price: null as number | null,
    max_price: null as number | null,
    bedrooms: null as number | null,
    bathrooms: null as number | null
  };

  sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' }
  ];

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.filters.type = params['type'] || '';
      this.filters.city = params['city'] || '';
      this.filters.address = params['address'] || '';
      this.filters.min_price = params['min_price'] ? +params['min_price'] : null;
      this.filters.max_price = params['max_price'] ? +params['max_price'] : null;
      this.loadProperties();
    });
  }

  loadProperties(): void {
    this.loading = true;
    // Convert null to undefined for API compatibility
    const apiFilters: any = {
      type: this.filters.type || undefined,
      city: this.filters.city || undefined,
      address: this.filters.address || undefined,
      min_price: this.filters.min_price ?? undefined,
      max_price: this.filters.max_price ?? undefined
    };
    
    this.apiService.getProperties(apiFilters).subscribe({
      next: (response) => {
        this.properties = response.data || response || [];
        this.applyLocalFilters();
        this.sortProperties();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  applyLocalFilters(): void {
    this.filteredProperties = [...this.properties];
    
    // Filter by bedrooms
    if (this.filters.bedrooms !== null) {
      if (this.filters.bedrooms === 4) {
        // For "4+", show properties with 4 or more bedrooms
        this.filteredProperties = this.filteredProperties.filter(
          p => {
            const bedrooms = p.bedrooms;
            return bedrooms !== null && bedrooms !== undefined && bedrooms >= 4;
          }
        );
      } else {
        // Exact match for 1, 2, 3 bedrooms
        this.filteredProperties = this.filteredProperties.filter(
          p => p.bedrooms === this.filters.bedrooms
        );
      }
    }
    
    // Filter by bathrooms
    if (this.filters.bathrooms !== null) {
      if (this.filters.bathrooms === 3) {
        // For "3+", show properties with 3 or more bathrooms
        this.filteredProperties = this.filteredProperties.filter(
          p => {
            const bathrooms = p.bathrooms;
            return bathrooms !== null && bathrooms !== undefined && bathrooms >= 3;
          }
        );
      } else {
        // Exact match for 1, 2 bathrooms
        this.filteredProperties = this.filteredProperties.filter(
          p => p.bathrooms === this.filters.bathrooms
        );
      }
    }
  }

  sortProperties(): void {
    switch (this.sortOption) {
      case 'price_low':
        this.filteredProperties.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        this.filteredProperties.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        // Keep original order (newest first from API)
        break;
    }
  }

  applyFilters(): void {
    // Update URL query params
    const queryParams: any = {};
    if (this.filters.type) queryParams.type = this.filters.type;
    if (this.filters.city) queryParams.city = this.filters.city;
    if (this.filters.address) queryParams.address = this.filters.address;
    if (this.filters.min_price) queryParams.min_price = this.filters.min_price;
    if (this.filters.max_price) queryParams.max_price = this.filters.max_price;
    
    this.router.navigate(['/properties'], { 
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true 
    });
    
    this.loadProperties();
  }

  onLocalFilterChange(): void {
    this.applyLocalFilters();
    this.sortProperties();
  }

  clearFilters(): void {
    this.filters = {
      type: '',
      city: '',
      address: '',
      min_price: null,
      max_price: null,
      bedrooms: null,
      bathrooms: null
    };
    this.router.navigate(['/properties']);
    this.loadProperties();
  }

  onSortChange(): void {
    this.sortProperties();
  }

  toggleView(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }
}

