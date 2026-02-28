import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Property {
  id: number;
  title: string;
  description: string;
  type: 'rent' | 'sale';
  price: number;
  status: 'available' | 'rented' | 'sold' | 'unavailable';
  address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  images?: PropertyImage[];
  landlord?: {
    id: number;
    user: {
      id: number;
      name: string;
      email: string;
    };
  };
}

export interface PropertyImage {
  id: number;
  image_path: string;
  image_url?: string; // Full URL from backend
  order: number;
}

export interface RentalRequest {
  id: number;
  tenant_id: number;
  property_id: number;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  rejection_reason?: string;
  property?: Property;
  tenant?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface Bid {
  id: number;
  tenant_id: number;
  property_id: number;
  amount: number;
  status: 'pending' | 'accepted' | 'rejected';
  rejection_reason?: string;
  property?: Property;
  tenant?: {
    id: number;
    name: string;
    email: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Properties
  getProperties(params?: {
    type?: string;
    city?: string;
    min_price?: number;
    max_price?: number;
    page?: number;
  }): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.http.get<any>(`${this.apiUrl}/properties`, { params: httpParams });
  }

  getProperty(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/properties/${id}`);
  }

  // Admin
  getPendingLandlords(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/landlords/pending`);
  }

  approveLandlord(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/landlords/${id}/approve`, {});
  }

  rejectLandlord(id: number, reason: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/admin/landlords/${id}/reject`, { rejection_reason: reason });
  }

  getLandlordsReport(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/reports/landlords`);
  }

  getPropertiesReport(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/reports/properties`);
  }

  getActivitiesReport(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/reports/activities`);
  }

  // Admin User Management
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/users`);
  }

  getUser(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/users/${id}`);
  }

  updateUser(id: number, user: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/admin/users/${id}`, user);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/users/${id}`);
  }

  // Admin Property Management
  getAllProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/admin/properties`);
  }

  getAdminProperty(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/admin/properties/${id}`);
  }

  updateAdminProperty(id: number, property: any): Observable<Property> {
    return this.http.put<Property>(`${this.apiUrl}/admin/properties/${id}`, property);
  }

  deleteAdminProperty(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/admin/properties/${id}`);
  }

  // Admin Landlords
  getAllLandlords(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/landlords`);
  }

  // Admin Rental Requests & Bids
  getAllRentalRequests(): Observable<RentalRequest[]> {
    return this.http.get<RentalRequest[]>(`${this.apiUrl}/admin/rental-requests`);
  }

  getAllBids(): Observable<Bid[]> {
    return this.http.get<Bid[]>(`${this.apiUrl}/admin/bids`);
  }

  // Landlord
  getLandlordProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/landlord/properties`);
  }

  createProperty(property: FormData): Observable<Property> {
    return this.http.post<Property>(`${this.apiUrl}/landlord/properties`, property);
  }

  updateProperty(id: number, property: FormData | Partial<Property>): Observable<Property> {
    // For FormData, use POST with _method=PUT (Laravel needs this for file uploads with PUT)
    if (property instanceof FormData) {
      property.append('_method', 'PUT');
      return this.http.post<Property>(`${this.apiUrl}/landlord/properties/${id}`, property);
    }
    // For JSON, use PUT directly
    return this.http.put<Property>(`${this.apiUrl}/landlord/properties/${id}`, property);
  }

  deleteProperty(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/landlord/properties/${id}`);
  }

  getLandlordRentalRequests(): Observable<RentalRequest[]> {
    return this.http.get<RentalRequest[]>(`${this.apiUrl}/landlord/rental-requests`);
  }

  respondToRentalRequest(id: number, action: 'accept' | 'reject', reason?: string): Observable<RentalRequest> {
    return this.http.post<RentalRequest>(`${this.apiUrl}/landlord/rental-requests/${id}/respond`, {
      action,
      rejection_reason: reason
    });
  }

  getLandlordBids(): Observable<Bid[]> {
    return this.http.get<Bid[]>(`${this.apiUrl}/landlord/bids`);
  }

  respondToBid(id: number, action: 'accept' | 'reject', reason?: string): Observable<Bid> {
    return this.http.post<Bid>(`${this.apiUrl}/landlord/bids/${id}/respond`, {
      action,
      rejection_reason: reason
    });
  }

  deletePropertyImage(propertyId: number, imageId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/landlord/properties/${propertyId}/images/${imageId}`);
  }

  // Tenant
  submitRentalRequest(propertyId: number, message?: string): Observable<RentalRequest> {
    return this.http.post<RentalRequest>(`${this.apiUrl}/tenant/rental-requests`, {
      property_id: propertyId,
      message
    });
  }

  placeBid(propertyId: number, amount: number): Observable<Bid> {
    return this.http.post<Bid>(`${this.apiUrl}/tenant/bids`, {
      property_id: propertyId,
      amount
    });
  }

  getMyRequests(): Observable<RentalRequest[]> {
    return this.http.get<RentalRequest[]>(`${this.apiUrl}/tenant/my-requests`);
  }

  getMyBids(): Observable<Bid[]> {
    return this.http.get<Bid[]>(`${this.apiUrl}/tenant/my-bids`);
  }

  applyAsLandlord(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/tenant/become-landlord`, formData);
  }

  getLandlordApplicationStatus(): Observable<{
    has_application: boolean;
    status?: 'pending' | 'approved' | 'rejected';
    landlord?: any;
  }> {
    return this.http.get<{
      has_application: boolean;
      status?: 'pending' | 'approved' | 'rejected';
      landlord?: any;
    }>(`${this.apiUrl}/tenant/landlord-application-status`);
  }

  cancelRentalRequest(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/tenant/rental-requests/${id}`);
  }

  withdrawBid(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/tenant/bids/${id}`);
  }

  // Statistics
  getStatistics(): Observable<{
    totalProperties: number;
    activeLandlords: number;
    happyTenants: number;
    propertiesRented: number;
    propertiesSold: number;
  }> {
    return this.http.get<{
      totalProperties: number;
      activeLandlords: number;
      happyTenants: number;
      propertiesRented: number;
      propertiesSold: number;
    }>(`${this.apiUrl}/statistics`);
  }

  // Testimonials
  getTestimonials(): Observable<Array<{
    id: number;
    userName: string;
    userRole: 'tenant' | 'landlord';
    userPhoto?: string;
    rating: number;
    comment: string;
    propertyTitle?: string;
  }>> {
    return this.http.get<Array<{
      id: number;
      userName: string;
      userRole: 'tenant' | 'landlord';
      userPhoto?: string;
      rating: number;
      comment: string;
      propertyTitle?: string;
    }>>(`${this.apiUrl}/testimonials`);
  }
}

