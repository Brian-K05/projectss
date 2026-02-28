<?php

namespace App\Http\Controllers;

use App\Models\RentalRequest;
use App\Models\Bid;
use App\Models\Property;
use App\Models\Landlord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TenantController extends Controller
{
    public function submitRentalRequest(Request $request)
    {
        $user = auth()->user();
        
        // Prevent landlords from making rental requests
        if ($user->role === 'landlord') {
            return response()->json([
                'message' => 'Landlords cannot submit rental requests. You can manage your properties from the landlord dashboard.'
            ], 403);
        }
        
        $validated = $request->validate([
            'property_id' => ['required', 'exists:properties,id'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $property = Property::findOrFail($validated['property_id']);

        if (!$property->isAvailable() || !$property->isForRent()) {
            return response()->json(['message' => 'Property is not available for rent'], 400);
        }

        $existingRequest = RentalRequest::where('tenant_id', auth()->id())
            ->where('property_id', $validated['property_id'])
            ->where('status', 'pending')
            ->first();

        if ($existingRequest) {
            return response()->json(['message' => 'You already have a pending request for this property'], 400);
        }

        $rentalRequest = RentalRequest::create([
            'tenant_id' => auth()->id(),
            'property_id' => $validated['property_id'],
            'message' => $validated['message'] ?? null,
            'status' => 'pending',
        ]);

        return response()->json($rentalRequest->load(['property', 'property.images']), 201);
    }

    public function placeBid(Request $request)
    {
        $user = auth()->user();
        
        // Prevent landlords from placing bids
        if ($user->role === 'landlord') {
            return response()->json([
                'message' => 'Landlords cannot place bids. You can manage your properties from the landlord dashboard.'
            ], 403);
        }
        
        $validated = $request->validate([
            'property_id' => ['required', 'exists:properties,id'],
            'amount' => ['required', 'numeric', 'min:0'],
        ]);

        $property = Property::findOrFail($validated['property_id']);

        if (!$property->isAvailable() || !$property->isForSale()) {
            return response()->json(['message' => 'Property is not available for sale'], 400);
        }

        if ($validated['amount'] < $property->price) {
            return response()->json(['message' => 'Bid amount must be at least the property price'], 400);
        }

        $existingBid = Bid::where('tenant_id', auth()->id())
            ->where('property_id', $validated['property_id'])
            ->where('status', 'pending')
            ->first();

        if ($existingBid) {
            return response()->json(['message' => 'You already have a pending bid for this property'], 400);
        }

        $bid = Bid::create([
            'tenant_id' => auth()->id(),
            'property_id' => $validated['property_id'],
            'amount' => $validated['amount'],
            'status' => 'pending',
        ]);

        return response()->json($bid->load(['property', 'property.images']), 201);
    }

    public function myRequests()
    {
        $requests = RentalRequest::with(['property', 'property.images', 'property.landlord.user'])
            ->where('tenant_id', auth()->id())
            ->latest()
            ->get();

        return response()->json($requests);
    }

    public function myBids()
    {
        $bids = Bid::with(['property', 'property.images', 'property.landlord.user'])
            ->where('tenant_id', auth()->id())
            ->latest()
            ->get();

        return response()->json($bids);
    }

    public function applyAsLandlord(Request $request)
    {
        $user = auth()->user();

        // Check if user is already a landlord
        if ($user->landlord) {
            return response()->json([
                'message' => 'You are already registered as a landlord',
                'landlord' => $user->landlord
            ], 400);
        }

        // Check if user is a tenant
        if ($user->role !== 'tenant') {
            return response()->json([
                'message' => 'Only tenants can apply to become landlords'
            ], 403);
        }

        $validated = $request->validate([
            'business_name' => ['nullable', 'string', 'max:255'],
            'business_address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'documents' => ['nullable', 'array'],
            'documents.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'], // 5MB max per file
        ]);

        try {
            $documentPaths = [];
            
            // Handle file uploads
            if ($request->hasFile('documents')) {
                foreach ($request->file('documents') as $document) {
                    $path = $document->store('landlord-documents', 'public');
                    $documentPaths[] = $path;
                }
            }

            // Create landlord record with pending status
            $landlord = Landlord::create([
                'user_id' => $user->id,
                'status' => 'pending',
                'documents' => $documentPaths,
            ]);

            // Update user role to landlord (they can still access tenant features until approved)
            $user->update(['role' => 'landlord']);

            return response()->json([
                'message' => 'Application submitted successfully. Waiting for admin approval.',
                'landlord' => $landlord->load('user')
            ], 201);
        } catch (\Exception $e) {
            Log::error('Failed to create landlord application: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to submit application. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function getLandlordApplicationStatus()
    {
        $user = auth()->user();
        
        if (!$user->landlord) {
            return response()->json([
                'has_application' => false,
                'message' => 'No landlord application found'
            ]);
        }

        return response()->json([
            'has_application' => true,
            'landlord' => $user->landlord,
            'status' => $user->landlord->status
        ]);
    }

    public function cancelRentalRequest($id)
    {
        $rentalRequest = RentalRequest::where('tenant_id', auth()->id())
            ->findOrFail($id);

        if ($rentalRequest->status !== 'pending') {
            return response()->json(['message' => 'Only pending requests can be cancelled'], 400);
        }

        $rentalRequest->delete();

        return response()->json(['message' => 'Rental request cancelled successfully']);
    }

    public function withdrawBid($id)
    {
        $bid = Bid::where('tenant_id', auth()->id())
            ->findOrFail($id);

        if ($bid->status !== 'pending') {
            return response()->json(['message' => 'Only pending bids can be withdrawn'], 400);
        }

        $bid->delete();

        return response()->json(['message' => 'Bid withdrawn successfully']);
    }
}

