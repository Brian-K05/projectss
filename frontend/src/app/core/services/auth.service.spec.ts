import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService, User } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUser: User = {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    role: 'tenant'
  };

  const mockAuthResponse = {
    user: mockUser,
    token: 'test-token-123'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register a new user', () => {
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      password_confirmation: 'password123',
      role: 'tenant' as const
    };

    service.register(registerData).subscribe(response => {
      expect(response.user).toEqual(mockUser);
      expect(response.token).toBe('test-token-123');
    });

    const req = httpMock.expectOne('http://localhost:8000/api/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(registerData);
    req.flush(mockAuthResponse);
  });

  it('should login a user', () => {
    service.login('test@example.com', 'password123').subscribe(response => {
      expect(response.user).toEqual(mockUser);
      expect(response.token).toBe('test-token-123');
    });

    const req = httpMock.expectOne('http://localhost:8000/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'test@example.com',
      password: 'password123'
    });
    req.flush(mockAuthResponse);
  });

  it('should store token and user in localStorage after login', () => {
    service.login('test@example.com', 'password123').subscribe();

    const req = httpMock.expectOne('http://localhost:8000/api/login');
    req.flush(mockAuthResponse);

    expect(localStorage.getItem('token')).toBe('test-token-123');
    expect(localStorage.getItem('user')).toBeTruthy();
  });

  it('should get current user', () => {
    localStorage.setItem('token', 'test-token-123');

    service.getCurrentUser().subscribe(user => {
      expect(user).toEqual(mockUser);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/user');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token-123');
    req.flush(mockUser);
  });

  it('should check if user is authenticated', () => {
    expect(service.isAuthenticated()).toBeFalsy();

    localStorage.setItem('token', 'test-token-123');
    expect(service.isAuthenticated()).toBeTruthy();
  });

  it('should get user from storage', () => {
    localStorage.setItem('user', JSON.stringify(mockUser));
    const user = service.getUser();
    expect(user).toEqual(mockUser);
  });

  it('should check user roles', () => {
    localStorage.setItem('user', JSON.stringify({ ...mockUser, role: 'admin' }));
    expect(service.isAdmin()).toBeTruthy();
    expect(service.isLandlord()).toBeFalsy();
    expect(service.isTenant()).toBeFalsy();
  });
});

