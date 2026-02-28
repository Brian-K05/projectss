<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\PropertyImage;
use App\Models\RentalRequest;
use App\Models\Bid;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LandlordController extends Controller
{
    public function index(Request $request)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $properties = Property::with('images')
            ->where('landlord_id', $landlord->id)
            ->latest()
            ->get();

        // Append image URLs to each property's images
        $properties->each(function($property) use ($request) {
            $baseUrl = $request->getSchemeAndHttpHost();
            $property->images->each(function($img) use ($baseUrl) {
                $img->image_url = $baseUrl . '/storage/' . $img->image_path;
            });
        });

        return response()->json($properties);
    }

    public function store(Request $request)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }


        // Convert empty strings to null for optional fields
        $input = $request->all();
        if (isset($input['bedrooms']) && ($input['bedrooms'] === '' || $input['bedrooms'] === null)) {
            unset($input['bedrooms']);
        }
        if (isset($input['bathrooms']) && ($input['bathrooms'] === '' || $input['bathrooms'] === null)) {
            unset($input['bathrooms']);
        }
        if (isset($input['area']) && ($input['area'] === '' || $input['area'] === null)) {
            unset($input['area']);
        }
        $request->merge($input);

        try {
            $validated = $request->validate([
                'title' => ['required', 'string', 'max:255'],
                'description' => ['required', 'string'],
                'type' => ['required', 'in:rent,sale'],
                'price' => ['required', 'numeric', 'min:0'],
                'address' => ['required', 'string'],
                'city' => ['required', 'string'],
                'state' => ['required', 'string'],
                'zip_code' => ['required', 'string'],
                'country' => ['nullable', 'string'],
                'bedrooms' => ['nullable', 'integer', 'min:0'],
                'bathrooms' => ['nullable', 'integer', 'min:0'],
                'area' => ['nullable', 'numeric', 'min:0'],
                'images' => ['nullable', 'array'],
                'images.*' => ['image', 'max:5120'],
            ], [
                'title.required' => 'Property title is required',
                'description.required' => 'Property description is required',
                'type.required' => 'Property type is required',
                'type.in' => 'Property type must be either rent or sale',
                'price.required' => 'Price is required',
                'price.numeric' => 'Price must be a valid number',
                'price.min' => 'Price must be at least 0',
                'address.required' => 'Address is required',
                'city.required' => 'City is required',
                'state.required' => 'State/Province is required',
                'zip_code.required' => 'Zip code is required',
                'bedrooms.integer' => 'Bedrooms must be a whole number',
                'bathrooms.integer' => 'Bathrooms must be a whole number',
                'area.numeric' => 'Area must be a valid number',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Validation failed:', [
                'errors' => $e->errors(),
                'request_data' => $request->all()
            ]);
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        }

        $property = Property::create([
            'landlord_id' => $landlord->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'type' => $validated['type'],
            'price' => $validated['price'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'state' => $validated['state'],
            'zip_code' => $validated['zip_code'],
            'country' => $validated['country'] ?? 'Philippines', // Tacloban City, Philippines
            'bedrooms' => $validated['bedrooms'] ?? null,
            'bathrooms' => $validated['bathrooms'] ?? null,
            'area' => $validated['area'] ?? null,
        ]);

        // Handle image uploads - check multiple ways files might be sent
        $imageFiles = [];
        
        // Method 1: Try standard images array
        if ($request->hasFile('images')) {
            $imageFiles = $request->file('images');
            if (!is_array($imageFiles)) {
                $imageFiles = [$imageFiles];
            }
        }
        
        // Method 2: Try images[0], images[1] format from FormData
        if (empty($imageFiles)) {
            $allFiles = $request->allFiles();
            
            // Look for files with keys starting with 'images'
            foreach ($allFiles as $key => $file) {
                if (strpos($key, 'images') === 0) {
                    if (is_array($file)) {
                        $imageFiles = array_merge($imageFiles, $file);
                    } else {
                        $imageFiles[] = $file;
                    }
                }
            }
        }
        
        // Method 3: Try accessing images as array directly
        if (empty($imageFiles) && $request->has('images')) {
            $imagesInput = $request->input('images');
            if (is_array($imagesInput)) {
                foreach ($imagesInput as $img) {
                    if ($img instanceof \Illuminate\Http\UploadedFile) {
                        $imageFiles[] = $img;
                    }
                }
            }
        }
        
        if (!empty($imageFiles)) {
            foreach ($imageFiles as $index => $image) {
                if ($image && $image->isValid()) {
                    try {
                        $path = $image->store('properties', 'public');
                        PropertyImage::create([
                            'property_id' => $property->id,
                            'image_path' => $path,
                            'order' => $index,
                        ]);
                    } catch (\Exception $e) {
                        \Log::error('Failed to store image:', [
                            'index' => $index,
                            'error' => $e->getMessage()
                        ]);
                    }
                }
            }
        }

        $propertyWithImages = $property->load('images');
        
        // Append image URLs to the response
        $propertyWithImages->images->each(function($img) use ($request) {
            $baseUrl = $request->getSchemeAndHttpHost();
            $img->image_url = $baseUrl . '/storage/' . $img->image_path;
        });

        return response()->json($propertyWithImages, 201);
    }

    public function show($id)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $property = Property::with('images')
            ->where('landlord_id', $landlord->id)
            ->findOrFail($id);

        // Append image URLs to the response
        $property->images->each(function($img) use ($request) {
            $baseUrl = $request->getSchemeAndHttpHost();
            $img->image_url = $baseUrl . '/storage/' . $img->image_path;
        });

        return response()->json($property);
    }

    public function update(Request $request, $id)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $property = Property::where('landlord_id', $landlord->id)
            ->findOrFail($id);

        // Convert empty strings to null for optional fields
        $input = $request->all();
        if (isset($input['bedrooms']) && ($input['bedrooms'] === '' || $input['bedrooms'] === null)) {
            unset($input['bedrooms']);
        }
        if (isset($input['bathrooms']) && ($input['bathrooms'] === '' || $input['bathrooms'] === null)) {
            unset($input['bathrooms']);
        }
        if (isset($input['area']) && ($input['area'] === '' || $input['area'] === null)) {
            unset($input['area']);
        }
        $request->merge($input);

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
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'max:5120'],
        ]);

        // Update property fields (excluding images - they're handled separately)
        $propertyData = $validated;
        unset($propertyData['images']);
        $property->update($propertyData);

        // Handle image uploads - EXACT COPY from store method
        $imageFiles = [];
        
        // Method 1: Try standard images array
        if ($request->hasFile('images')) {
            $imageFiles = $request->file('images');
            if (!is_array($imageFiles)) {
                $imageFiles = [$imageFiles];
            }
        }
        
        // Method 2: Try images[0], images[1] format from FormData
        if (empty($imageFiles)) {
            $allFiles = $request->allFiles();
            
            // Look for files with keys starting with 'images'
            foreach ($allFiles as $key => $file) {
                if (strpos($key, 'images') === 0) {
                    if (is_array($file)) {
                        $imageFiles = array_merge($imageFiles, $file);
                    } else {
                        $imageFiles[] = $file;
                    }
                }
            }
        }
        
        // Method 3: Try accessing images as array directly
        if (empty($imageFiles) && $request->has('images')) {
            $imagesInput = $request->input('images');
            if (is_array($imagesInput)) {
                foreach ($imagesInput as $img) {
                    if ($img instanceof \Illuminate\Http\UploadedFile) {
                        $imageFiles[] = $img;
                    }
                }
            }
        }
        
        if (!empty($imageFiles)) {
            $existingImageCount = $property->images()->count();
            
            foreach ($imageFiles as $index => $image) {
                if ($image && $image->isValid()) {
                    try {
                        $path = $image->store('properties', 'public');
                        PropertyImage::create([
                            'property_id' => $property->id,
                            'image_path' => $path,
                            'order' => $existingImageCount + $index,
                        ]);
                    } catch (\Exception $e) {
                        \Log::error('Failed to store image:', [
                            'index' => $index,
                            'error' => $e->getMessage()
                        ]);
                    }
                }
            }
        }

        // Reload property with images and append URLs
        $propertyWithImages = $property->load('images');
        
        // Append image URLs to the response
        $propertyWithImages->images->each(function($img) use ($request) {
            $baseUrl = $request->getSchemeAndHttpHost();
            $img->image_url = $baseUrl . '/storage/' . $img->image_path;
        });

        return response()->json($propertyWithImages);
    }

    public function destroy($id)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $property = Property::where('landlord_id', $landlord->id)
            ->findOrFail($id);

        foreach ($property->images as $image) {
            Storage::disk('public')->delete($image->image_path);
            $image->delete();
        }

        $property->delete();

        return response()->json(['message' => 'Property deleted successfully']);
    }

    public function rentalRequests()
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $requests = RentalRequest::with(['tenant', 'property'])
            ->whereHas('property', function ($query) use ($landlord) {
                $query->where('landlord_id', $landlord->id);
            })
            ->latest()
            ->get();

        return response()->json($requests);
    }

    public function respondToRentalRequest(Request $request, $id)
    {
        $validated = $request->validate([
            'action' => ['required', 'in:accept,reject'],
            'rejection_reason' => ['required_if:action,reject', 'string', 'max:500'],
        ]);

        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $rentalRequest = RentalRequest::with('property')
            ->whereHas('property', function ($query) use ($landlord) {
                $query->where('landlord_id', $landlord->id);
            })
            ->findOrFail($id);

        if ($validated['action'] === 'accept') {
            $rentalRequest->update(['status' => 'accepted']);
            $rentalRequest->property->update(['status' => 'rented']);
        } else {
            $rentalRequest->update([
                'status' => 'rejected',
                'rejection_reason' => $validated['rejection_reason'],
            ]);
        }

        return response()->json($rentalRequest->load(['tenant', 'property']));
    }

    public function bids()
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $bids = Bid::with(['tenant', 'property'])
            ->whereHas('property', function ($query) use ($landlord) {
                $query->where('landlord_id', $landlord->id);
            })
            ->latest()
            ->get();

        return response()->json($bids);
    }

    public function respondToBid(Request $request, $id)
    {
        $validated = $request->validate([
            'action' => ['required', 'in:accept,reject'],
            'rejection_reason' => ['required_if:action,reject', 'string', 'max:500'],
        ]);

        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $bid = Bid::with('property')
            ->whereHas('property', function ($query) use ($landlord) {
                $query->where('landlord_id', $landlord->id);
            })
            ->findOrFail($id);

        if ($validated['action'] === 'accept') {
            $bid->update(['status' => 'accepted']);
            $bid->property->update(['status' => 'sold']);
        } else {
            $bid->update([
                'status' => 'rejected',
                'rejection_reason' => $validated['rejection_reason'],
            ]);
        }

        return response()->json($bid->load(['tenant', 'property']));
    }

    public function deletePropertyImage($propertyId, $imageId)
    {
        $landlord = auth()->user()->landlord;

        if (!$landlord || !$landlord->isApproved()) {
            return response()->json(['message' => 'Landlord not approved'], 403);
        }

        $property = Property::where('landlord_id', $landlord->id)
            ->findOrFail($propertyId);

        $image = PropertyImage::where('property_id', $property->id)
            ->findOrFail($imageId);

        Storage::disk('public')->delete($image->image_path);
        $image->delete();

        return response()->json(['message' => 'Image deleted successfully']);
    }
}

