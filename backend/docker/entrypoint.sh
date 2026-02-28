#!/bin/sh
set -e

# Wait for MySQL to be ready (with timeout)
timeout=60
elapsed=0
until php artisan migrate:status > /dev/null 2>&1 || [ $elapsed -ge $timeout ]; do
  echo "Waiting for database connection... ($elapsed/$timeout seconds)"
  sleep 2
  elapsed=$((elapsed + 2))
done

# Run migrations (non-blocking)
php artisan migrate --force || echo "Migration failed or already up to date"

# Create storage symlink - remove directory if it exists and create symlink
if [ -d /var/www/html/public/storage ] && [ ! -L /var/www/html/public/storage ]; then
    echo "Removing existing storage directory..."
    rm -rf /var/www/html/public/storage
fi

if [ ! -L /var/www/html/public/storage ]; then
    echo "Creating storage symlink..."
    php artisan storage:link || echo "Storage link creation failed, trying manual symlink..."
    # Fallback: create symlink manually if artisan command fails
    if [ ! -L /var/www/html/public/storage ]; then
        ln -sf /var/www/html/storage/app/public /var/www/html/public/storage
        echo "Storage symlink created manually"
    fi
else
    echo "Storage symlink already exists"
fi

# Verify symlink
if [ -L /var/www/html/public/storage ]; then
    echo "Storage symlink verified: $(ls -la /var/www/html/public/storage)"
else
    echo "WARNING: Storage symlink was not created!"
fi

# Verify storage directory exists
if [ ! -d /var/www/html/storage/app/public ]; then
    echo "Creating storage/app/public directory..."
    mkdir -p /var/www/html/storage/app/public
    chown -R www-data:www-data /var/www/html/storage
    chmod -R 755 /var/www/html/storage
fi

# Start PHP-FPM and Nginx
echo "Starting PHP-FPM and Nginx..."
php-fpm -D
nginx -g 'daemon off;'

