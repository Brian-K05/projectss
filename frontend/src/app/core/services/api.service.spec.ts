import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService, Property } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApiService]
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get properties', () => {
    const mockProperties = [
      {
        id: 1,
        title: 'Test Property',
        description: 'Test',
        type: 'rent',
        price: 10000,
        status: 'available',
        address: '123 Test St',
        city: 'Tacloban City',
        state: 'Leyte',
        zip_code: '6500'
      }
    ];

    service.getProperties().subscribe(properties => {
      expect(properties).toEqual(mockProperties);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/properties');
    expect(req.request.method).toBe('GET');
    req.flush(mockProperties);
  });

  it('should get single property', () => {
    const mockProperty: Property = {
      id: 1,
      title: 'Test Property',
      description: 'Test',
      type: 'rent',
      price: 10000,
      status: 'available',
      address: '123 Test St',
      city: 'Tacloban City',
      state: 'Leyte',
      zip_code: '6500',
      country: 'Philippines'
    };

    service.getProperty(1).subscribe(property => {
      expect(property).toEqual(mockProperty);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/properties/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockProperty);
  });

  it('should create property with FormData', () => {
    const formData = new FormData();
    formData.append('title', 'New Property');
    formData.append('description', 'Test');
    formData.append('type', 'rent');
    formData.append('price', '10000');

    const mockProperty: Property = {
      id: 1,
      title: 'New Property',
      description: 'Test',
      type: 'rent',
      price: 10000,
      status: 'available',
      address: '123 Test St',
      city: 'Tacloban City',
      state: 'Leyte',
      zip_code: '6500',
      country: 'Philippines'
    };

    service.createProperty(formData).subscribe(property => {
      expect(property).toEqual(mockProperty);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/landlord/properties');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    req.flush(mockProperty);
  });

  it('should submit rental request', () => {
    service.submitRentalRequest(1, 'I want to rent this').subscribe();

    const req = httpMock.expectOne('http://localhost:8000/api/tenant/rental-requests');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      property_id: 1,
      message: 'I want to rent this'
    });
    req.flush({ id: 1, status: 'pending' });
  });

  it('should place a bid', () => {
    service.placeBid(1, 15000).subscribe();

    const req = httpMock.expectOne('http://localhost:8000/api/tenant/bids');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      property_id: 1,
      amount: 15000
    });
    req.flush({ id: 1, amount: 15000, status: 'pending' });
  });
});

