#!/bin/bash

echo "========================================="
echo "Property Rental Management Setup"
echo "========================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is running
echo -e "${YELLOW}Checking Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo "Docker is not running. Please start Docker and try again."
    exit 1
fi
echo -e "${GREEN}Docker is running${NC}"

# Backend setup
echo -e "\n${YELLOW}Setting up backend...${NC}"
cd backend

# Check if PHP and composer are installed locally
if command -v php &> /dev/null && command -v composer &> /dev/null; then
    echo "Installing PHP dependencies locally..."
    composer install --no-interaction 2>/dev/null || echo "Note: Dependencies will be installed in Docker container"
    
    # Generate application key if .env exists but APP_KEY is empty
    if [ -f .env ]; then
        if grep -q "APP_KEY=$" .env || ! grep -q "APP_KEY=" .env; then
            echo "Generating application key..."
            php artisan key:generate --force 2>/dev/null || echo "Note: Run 'docker-compose exec laravel-api php artisan key:generate' after containers start"
        fi
    fi
else
    echo "PHP/Composer not installed locally. Dependencies will be installed in Docker container."
fi

cd ..

# Frontend setup
echo -e "\n${YELLOW}Setting up frontend...${NC}"
cd frontend

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "npm is not installed. You'll need to install dependencies manually or use Docker."
else
    echo "Installing Node dependencies..."
    npm install
fi

cd ..

# Docker setup
echo -e "\n${YELLOW}Starting Docker containers...${NC}"
docker-compose up -d

echo -e "\n${YELLOW}Waiting for services to be ready...${NC}"
sleep 10

# Run migrations
echo -e "\n${YELLOW}Running database migrations...${NC}"
docker-compose exec -T laravel-api php artisan migrate --force 2>/dev/null || echo "Note: Run migrations manually: docker-compose exec laravel-api php artisan migrate"

# Create storage link
echo -e "\n${YELLOW}Creating storage link...${NC}"
docker-compose exec -T laravel-api php artisan storage:link 2>/dev/null || echo "Note: Create storage link manually: docker-compose exec laravel-api php artisan storage:link"

echo -e "\n${GREEN}========================================="
echo "Setup Complete!"
echo "=========================================${NC}"
echo ""
echo "Frontend: http://localhost:4200"
echo "Backend API: http://localhost:8000"
echo ""
echo "To create an admin user, run:"
echo "  docker-compose exec laravel-api php artisan tinker"
echo "  Then create a user with role 'admin'"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""

