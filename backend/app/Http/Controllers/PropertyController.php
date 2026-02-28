<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Landlord;
use App\Models\User;
use App\Models\RentalRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PropertyController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Property::with(['images', 'landlord.user'])
                ->where('status', 'available');

            if ($request->filled('type')) {
                $query->where('type', $request->type);
            }

            if ($request->filled('city')) {
                $query->where('city', 'like', '%' . $request->city . '%');
            }

            if ($request->filled('address')) {
                $query->where('address', 'like', '%' . $request->address . '%');
            }

            if ($request->filled('min_price')) {
                $query->where('price', '>=', $request->min_price);
            }

            if ($request->filled('max_price')) {
                $query->where('price', '<=', $request->max_price);
            }

            $properties = $query->latest()->paginate(12);

            // Append image URLs to each property's images
            $baseUrl = $request->getSchemeAndHttpHost();
            $properties->getCollection()->transform(function($property) use ($baseUrl) {
                $property->images->each(function($img) use ($baseUrl) {
                    $img->image_url = $baseUrl . '/storage/' . $img->image_path;
                });
                return $property;
            });

            return response()->json($properties);
        } catch (\Exception $e) {
            \Log::error('PropertyController index error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to fetch properties'], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $property = Property::with(['images', 'landlord.user'])
            ->findOrFail($id);

        // Append image URLs to the response
        $baseUrl = $request->getSchemeAndHttpHost();
        $property->images->each(function($img) use ($baseUrl) {
            $img->image_url = $baseUrl . '/storage/' . $img->image_path;
        });

        return response()->json($property);
    }

    public function statistics()
    {
        try {
            $totalProperties = Property::count();
            $activeLandlords = Landlord::where('status', 'approved')->count();
            $happyTenants = User::where('role', 'tenant')->count();
            $propertiesRented = Property::where('status', 'rented')->count();
            $propertiesSold = Property::where('status', 'sold')->count();

            return response()->json([
                'totalProperties' => $totalProperties,
                'activeLandlords' => $activeLandlords,
                'happyTenants' => $happyTenants,
                'propertiesRented' => $propertiesRented,
                'propertiesSold' => $propertiesSold,
            ]);
        } catch (\Exception $e) {
            \Log::error('PropertyController statistics error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to fetch statistics'], 500);
        }
    }

    public function testimonials()
    {
        // Return empty array for now - frontend has fallback mock data
        // In the future, this could be connected to a testimonials table/model
        return response()->json([]);
    }
}

