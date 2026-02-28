# Property Rental Management

Full-stack app for managing property listings (Angular 17 + Laravel 11). Runs locally with Docker.

## Run locally

```bash
docker-compose up -d
docker-compose exec laravel-api php artisan migrate
docker-compose exec laravel-api php artisan db:seed
```

- **Frontend:** http://localhost:4200  
- **API:** http://localhost:8000  
- **phpMyAdmin:** http://localhost:8080  

## Test accounts

| Role    | Email                  | Password |
|---------|------------------------|----------|
| Admin   | admin@example.com      | password |
| Landlord| maria.santos@example.com | password |
| Tenant  | john.smith@example.com | password |

## Stack

- Backend: Laravel 11, PHP 8.2, MySQL 8
- Frontend: Angular 17, Angular Material
- Docker Compose for local development
