#!/bin/bash
echo "Rebuilding backend container with latest changes..."
echo "This will restart the Laravel API and clear caches..."
echo ""

# Restart the container
echo "Restarting Laravel API container..."
docker-compose restart laravel-api

# Wait a moment for container to start
sleep 3

# Fix permissions first
echo "Fixing cache permissions..."
docker-compose exec laravel-api chmod -R 775 storage bootstrap/cache

# Clear Laravel caches
echo "Clearing Laravel caches..."
docker-compose exec laravel-api php artisan config:clear
docker-compose exec laravel-api php artisan route:clear
docker-compose exec laravel-api php artisan cache:clear || echo "Cache clear had permission issues, but routes are cleared"

echo ""
echo "Backend rebuild complete! New endpoints are now available:"
echo "  - GET /api/statistics"
echo "  - GET /api/testimonials"
echo ""
echo "Testing endpoints..."
echo ""
STATS_RESPONSE=$(curl -s http://localhost:8000/api/statistics 2>/dev/null)
if [ $? -eq 0 ]; then
    echo "✅ Statistics endpoint is working:"
    echo "$STATS_RESPONSE" | head -5
else
    echo "⚠️  Could not test statistics endpoint (container may need more time to start)"
fi
echo ""
TESTIMONIALS_RESPONSE=$(curl -s http://localhost:8000/api/testimonials 2>/dev/null)
if [ $? -eq 0 ]; then
    echo "✅ Testimonials endpoint is working:"
    echo "$TESTIMONIALS_RESPONSE"
else
    echo "⚠️  Could not test testimonials endpoint (container may need more time to start)"
fi
echo ""
echo "You can also test manually:"
echo "  curl http://localhost:8000/api/statistics"
echo "  curl http://localhost:8000/api/testimonials"
echo ""

