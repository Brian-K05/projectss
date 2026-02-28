#!/bin/bash

# Project Cleanup Script for AWS Deployment
# This script removes development/temporary files

echo "Starting project cleanup..."

# Remove development scripts
echo "Removing development scripts..."
rm -f access-mysql.sh
rm -f apply-docker-changes.sh
rm -f check-database.sh
rm -f check-frontend-status.sh
rm -f check-logs.sh
rm -f create-missing-tables.sh
rm -f fix-api.sh
rm -f fix-build-error.sh
rm -f fix-cache-permissions.sh
rm -f fix-cache.sh
rm -f fix-cors-complete.sh
rm -f fix-registration.sh
rm -f fix-storage-symlink.sh
rm -f quick-restart-docker.sh
rm -f rebuild-frontend.sh
rm -f restart-backend.sh
rm -f test-api-connection.sh
rm -f test-api.sh
rm -f create-admin.bat
rm -f create-admin.sh
rm -f rebuild-backend.bat
rm -f run-seeders.bat
rm -f setup.bat

# Remove old documentation (consolidated into new docs)
echo "Removing old documentation files..."
rm -f ADMIN_INTERFACE_UPDATE.md
rm -f BACKEND_FRONTEND_CONNECTION_FIXES.md
rm -f BUILD_FIX_INSTRUCTIONS.md
rm -f BUILD_INSTRUCTIONS.md
rm -f DEBUG_PROPERTY_CREATION.md
rm -f DOCKER_FRONTEND_STATUS.md
rm -f DOCKER_REBUILD_BACKEND.md
rm -f DOCKER_REBUILD_INSTRUCTIONS.md
rm -f FEATURE_COMPLETION_SUMMARY.md
rm -f FEATURES_IMPLEMENTATION.md
rm -f FIXES.md
rm -f NAVIGATION_FIXES.md
rm -f PROJECT_ANALYSIS.md
rm -f PROJECT_FINALIZATION.md
rm -f REBUILD_INSTRUCTIONS.md
rm -f QUICKSTART.md
rm -f SETUP.md

# Clean Laravel cache files (keep directory structure)
echo "Cleaning Laravel cache..."
cd backend
rm -f bootstrap/cache/*.php
rm -rf storage/framework/cache/*
rm -rf storage/framework/sessions/*
rm -rf storage/framework/views/*
cd ..

# Clean frontend build artifacts
echo "Cleaning frontend build artifacts..."
cd frontend
rm -rf dist/
rm -rf .angular/
cd ..

# Remove cleanup plan (no longer needed after cleanup)
echo "Cleanup complete!"
echo ""
echo "Files removed:"
echo "  - Development scripts (.sh, .bat)"
echo "  - Old documentation files"
echo "  - Cache files"
echo "  - Build artifacts"
echo ""
echo "Essential files kept:"
echo "  - DEFENSE_GUIDE.md"
echo "  - QUICK_REFERENCE.md"
echo "  - PROJECT_STRUCTURE.md"
echo "  - TESTING_CHECKLIST.md"
echo "  - AWS_DEPLOYMENT_GUIDE.md"
echo "  - README.md"
echo "  - docker-compose.yml"
echo "  - docker-compose.prod.yml"
echo "  - Dockerrun.aws.json"
echo ""
echo "Project is now ready for AWS deployment!"

