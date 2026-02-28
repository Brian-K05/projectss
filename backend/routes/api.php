<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\LandlordController;
use App\Http\Controllers\TenantController;

// Public routes
Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{id}', [PropertyController::class, 'show']);
Route::get('/statistics', [PropertyController::class, 'statistics']);
Route::get('/testimonials', [PropertyController::class, 'testimonials']);

// Authentication routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/user', [AuthController::class, 'user'])->middleware('auth:sanctum');

// Admin routes
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    // Landlord Management
    Route::get('/landlords/pending', [AdminController::class, 'pendingLandlords']);
    Route::get('/landlords', [AdminController::class, 'getAllLandlords']);
    Route::post('/landlords/{id}/approve', [AdminController::class, 'approveLandlord']);
    Route::post('/landlords/{id}/reject', [AdminController::class, 'rejectLandlord']);
    
    // User Management
    Route::get('/users', [AdminController::class, 'getAllUsers']);
    Route::get('/users/{id}', [AdminController::class, 'getUser']);
    Route::put('/users/{id}', [AdminController::class, 'updateUser']);
    Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
    
    // Property Management
    Route::get('/properties', [AdminController::class, 'getAllProperties']);
    Route::get('/properties/{id}', [AdminController::class, 'getProperty']);
    Route::put('/properties/{id}', [AdminController::class, 'updateProperty']);
    Route::delete('/properties/{id}', [AdminController::class, 'deleteProperty']);
    
    // Rental Requests & Bids
    Route::get('/rental-requests', [AdminController::class, 'getAllRentalRequests']);
    Route::get('/bids', [AdminController::class, 'getAllBids']);
    
    // Reports
    Route::get('/reports/landlords', [AdminController::class, 'landlordsReport']);
    Route::get('/reports/properties', [AdminController::class, 'propertiesReport']);
    Route::get('/reports/activities', [AdminController::class, 'activitiesReport']);
});

// Landlord routes
Route::middleware(['auth:sanctum', 'role:landlord'])->prefix('landlord')->group(function () {
    // Add POST route for updates with files BEFORE apiResource (so it takes precedence)
    // This handles FormData updates (POST with _method=PUT in FormData)
    Route::post('/properties/{id}', [LandlordController::class, 'update'])->where('id', '[0-9]+');
    Route::apiResource('properties', LandlordController::class);
    Route::delete('/properties/{propertyId}/images/{imageId}', [LandlordController::class, 'deletePropertyImage']);
    Route::get('/rental-requests', [LandlordController::class, 'rentalRequests']);
    Route::post('/rental-requests/{id}/respond', [LandlordController::class, 'respondToRentalRequest']);
    Route::get('/bids', [LandlordController::class, 'bids']);
    Route::post('/bids/{id}/respond', [LandlordController::class, 'respondToBid']);
});

// Tenant routes
Route::middleware(['auth:sanctum', 'role:tenant'])->prefix('tenant')->group(function () {
    Route::post('/rental-requests', [TenantController::class, 'submitRentalRequest']);
    Route::delete('/rental-requests/{id}', [TenantController::class, 'cancelRentalRequest']);
    Route::post('/bids', [TenantController::class, 'placeBid']);
    Route::delete('/bids/{id}', [TenantController::class, 'withdrawBid']);
    Route::get('/my-requests', [TenantController::class, 'myRequests']);
    Route::get('/my-bids', [TenantController::class, 'myBids']);
    Route::post('/become-landlord', [TenantController::class, 'applyAsLandlord']);
    Route::get('/landlord-application-status', [TenantController::class, 'getLandlordApplicationStatus']);
});

