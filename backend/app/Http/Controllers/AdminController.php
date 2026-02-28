<?php

namespace App\Http\Controllers;

use App\Models\Landlord;
use App\Models\Property;
use App\Models\RentalRequest;
use App\Models\Bid;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    public function pendingLandlords()
    {
        $landlords = Landlord::with('user')
            ->where('status', 'pending')
            ->latest()
            ->get();

        return response()->json($landlords);
    }

    public function approveLandlord($id)
    {
        $landlord = Landlord::findOrFail($id);

        if ($landlord->status !== 'pending') {
            return response()->json(['message' => 'Landlord is not pending approval'], 400);
        }

        $landlord->update([
            'status' => 'approved',
            'rejection_reason' => null,
        ]);

        return response()->json(['message' => 'Landlord approved successfully', 'landlord' => $landlord->load('user')]);
    }

    public function rejectLandlord(Request $request, $id)
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'max:500'],
        ]);

        $landlord = Landlord::findOrFail($id);

        if ($landlord->status !== 'pending') {
            return response()->json(['message' => 'Landlord is not pending approval'], 400);
        }

        $landlord->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['rejection_reason'],
        ]);

        return response()->json(['message' => 'Landlord rejected', 'landlord' => $landlord->load('user')]);
    }

    public function landlordsReport()
    {
        $approved = Landlord::where('status', 'approved')->count();
        $pending = Landlord::where('status', 'pending')->count();
        $rejected = Landlord::where('status', 'rejected')->count();

        return response()->json([
            'approved' => $approved,
            'pending' => $pending,
            'rejected' => $rejected,
            'total' => $approved + $pending + $rejected,
        ]);
    }

    public function propertiesReport()
    {
        $available = Property::where('status', 'available')->count();
        $rented = Property::where('status', 'rented')->count();
        $sold = Property::where('status', 'sold')->count();
        $unavailable = Property::where('status', 'unavailable')->count();

        return response()->json([
            'available' => $available,
            'rented' => $rented,
            'sold' => $sold,
            'unavailable' => $unavailable,
            'total' => $available + $rented + $sold + $unavailable,
        ]);
    }

    public function activitiesReport()
    {
        $rentalRequests = RentalRequest::count();
        $pendingRequests = RentalRequest::where('status', 'pending')->count();
        $acceptedRequests = RentalRequest::where('status', 'accepted')->count();

        $bids = Bid::count();
        $pendingBids = Bid::where('status', 'pending')->count();
        $acceptedBids = Bid::where('status', 'accepted')->count();

        return response()->json([
            'rental_requests' => [
                'total' => $rentalRequests,
                'pending' => $pendingRequests,
                'accepted' => $acceptedRequests,
            ],
            'bids' => [
                'total' => $bids,
                'pending' => $pendingBids,
                'accepted' => $acceptedBids,
            ],
        ]);
    }

    // User Management
    public function getAllUsers()
    {
        $users = User::with('landlord')
            ->latest()
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'phone' => $user->phone,
                    'landlord_status' => $user->landlord ? $user->landlord->status : null,
                    'created_at' => $user->created_at,
                ];
            });

        return response()->json($users);
    }

    public function getUser($id)
    {
        $user = User::with('landlord', 'properties', 'rentalRequests', 'bids')
            ->findOrFail($id);

        return response()->json($user);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        // Prevent admin from changing their own role
        if ($user->id === auth()->id() && $request->has('role')) {
            return response()->json(['message' => 'You cannot change your own role'], 400);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'unique:users,email,' . $id],
            'role' => ['sometimes', 'required', 'in:admin,landlord,tenant'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $user->update($validated);

        return response()->json(['message' => 'User updated successfully', 'user' => $user->load('landlord')]);
    }

    public function deleteUser($id)
    {
        $user = User::findOrFail($id);

        // Prevent admin from deleting themselves
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'You cannot delete your own account'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    // Property Management
    public function getAllProperties()
    {
        $properties = Property::with(['images', 'landlord.user'])
            ->latest()
            ->get();

        return response()->json($properties);
    }

    public function getProperty($id)
    {
        $property = Property::with(['images', 'landlord.user', 'rentalRequests.tenant', 'bids.tenant'])
            ->findOrFail($id);

        return response()->json($property);
    }

    public function updateProperty(Request $request, $id)
    {
        $property = Property::findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'type' => ['sometimes', 'required', 'in:rent,sale'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'status' => ['sometimes', 'required', 'in:available,rented,sold,unavailable'],
            'address' => ['sometimes', 'required', 'string'],
            'city' => ['sometimes', 'required', 'string'],
            'state' => ['sometimes', 'required', 'string'],
            'zip_code' => ['sometimes', 'required', 'string'],
            'bedrooms' => ['nullable', 'integer', 'min:0'],
            'bathrooms' => ['nullable', 'integer', 'min:0'],
            'area' => ['nullable', 'numeric', 'min:0'],
        ]);

        $property->update($validated);

        return response()->json(['message' => 'Property updated successfully', 'property' => $property->load('images', 'landlord.user')]);
    }

    public function deleteProperty($id)
    {
        $property = Property::with('images')->findOrFail($id);

        foreach ($property->images as $image) {
            \Storage::disk('public')->delete($image->image_path);
            $image->delete();
        }

        $property->delete();

        return response()->json(['message' => 'Property deleted successfully']);
    }

    // View All Landlords
    public function getAllLandlords()
    {
        $landlords = Landlord::with('user', 'properties')
            ->latest()
            ->get();

        return response()->json($landlords);
    }

    // View All Rental Requests
    public function getAllRentalRequests()
    {
        $requests = RentalRequest::with(['tenant', 'property', 'property.landlord.user'])
            ->latest()
            ->get();

        return response()->json($requests);
    }

    // View All Bids
    public function getAllBids()
    {
        $bids = Bid::with(['tenant', 'property', 'property.landlord.user'])
            ->latest()
            ->get();

        return response()->json($bids);
    }
}

