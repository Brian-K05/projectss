<?php

namespace Database\Seeders;

use App\Models\Landlord;
use App\Models\Property;
use Illuminate\Database\Seeder;

class PropertySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $landlord1 = Landlord::whereHas('user', function($q) {
            $q->where('email', 'maria.santos@example.com');
        })->first();

        $landlord2 = Landlord::whereHas('user', function($q) {
            $q->where('email', 'juan.delacruz@example.com');
        })->first();

        $landlord3 = Landlord::whereHas('user', function($q) {
            $q->where('email', 'ana.garcia@example.com');
        })->first();

        // Properties for Rent - Available
        Property::create([
            'landlord_id' => $landlord1->id,
            'title' => 'Modern 2BR Apartment in Downtown Tacloban',
            'description' => 'Beautiful modern apartment located in the heart of Tacloban City. Close to shopping centers, schools, and business districts. Fully furnished with air conditioning, wifi ready, and secure parking.',
            'type' => 'rent',
            'price' => 15000,
            'status' => 'available',
            'address' => '123 Real Street',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 2,
            'bathrooms' => 1,
            'area' => 45.5,
        ]);

        Property::create([
            'landlord_id' => $landlord1->id,
            'title' => 'Spacious 3BR House Near Airport',
            'description' => 'Large family home perfect for families. Features a spacious living area, modern kitchen, and a beautiful garden. Located near Daniel Z. Romualdez Airport for easy travel access.',
            'type' => 'rent',
            'price' => 25000,
            'status' => 'available',
            'address' => '456 Airport Road',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'area' => 120.0,
        ]);

        Property::create([
            'landlord_id' => $landlord2->id,
            'title' => 'Cozy Studio Unit in Business District',
            'description' => 'Perfect for professionals or students. Compact but well-designed studio unit with all essential amenities. Walking distance to offices and universities.',
            'type' => 'rent',
            'price' => 8000,
            'status' => 'available',
            'address' => '789 Business Avenue',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 1,
            'bathrooms' => 1,
            'area' => 25.0,
        ]);

        Property::create([
            'landlord_id' => $landlord2->id,
            'title' => 'Luxury 4BR Mansion with Pool',
            'description' => 'Stunning luxury mansion with private pool, landscaped garden, and modern amenities. Perfect for large families or as a vacation home. Includes 24/7 security.',
            'type' => 'rent',
            'price' => 50000,
            'status' => 'available',
            'address' => '321 Mansion Drive',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 4,
            'bathrooms' => 3,
            'area' => 250.0,
        ]);

        // Properties for Rent - Rented
        Property::create([
            'landlord_id' => $landlord3->id,
            'title' => '2BR Condo Unit with Sea View',
            'description' => 'Beautiful condominium unit with stunning sea views. Modern amenities, swimming pool, gym, and parking included.',
            'type' => 'rent',
            'price' => 18000,
            'status' => 'rented',
            'address' => '555 Coastal Boulevard',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 2,
            'bathrooms' => 2,
            'area' => 60.0,
        ]);

        // Properties for Sale - Available
        Property::create([
            'landlord_id' => $landlord1->id,
            'title' => 'Affordable 2BR House for Sale',
            'description' => 'Well-maintained house in a quiet neighborhood. Perfect starter home for young families. Good investment opportunity.',
            'type' => 'sale',
            'price' => 2500000,
            'status' => 'available',
            'address' => '111 Peaceful Street',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 2,
            'bathrooms' => 1,
            'area' => 80.0,
        ]);

        Property::create([
            'landlord_id' => $landlord2->id,
            'title' => 'Modern 3BR House with Garage',
            'description' => 'Newly built modern house with spacious rooms, modern kitchen, and 2-car garage. Located in a gated community with security.',
            'type' => 'sale',
            'price' => 3500000,
            'status' => 'available',
            'address' => '222 Modern Avenue',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'area' => 150.0,
        ]);

        Property::create([
            'landlord_id' => $landlord3->id,
            'title' => 'Luxury 5BR Estate with Land',
            'description' => 'Premium estate property with large lot, modern architecture, and premium finishes. Includes guest house and large garden.',
            'type' => 'sale',
            'price' => 8500000,
            'status' => 'available',
            'address' => '333 Estate Road',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 5,
            'bathrooms' => 4,
            'area' => 400.0,
        ]);

        // Properties for Sale - Sold
        Property::create([
            'landlord_id' => $landlord1->id,
            'title' => 'Commercial Lot in Prime Location',
            'description' => 'Prime commercial lot perfect for business establishment. High foot traffic area, ideal for retail or restaurant.',
            'type' => 'sale',
            'price' => 5000000,
            'status' => 'sold',
            'address' => '444 Commercial Street',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => null,
            'bathrooms' => null,
            'area' => 200.0,
        ]);

        // More properties for variety
        Property::create([
            'landlord_id' => $landlord2->id,
            'title' => '1BR Apartment Near University',
            'description' => 'Perfect for students or young professionals. Close to Eastern Visayas State University and other educational institutions.',
            'type' => 'rent',
            'price' => 7000,
            'status' => 'available',
            'address' => '666 University Drive',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 1,
            'bathrooms' => 1,
            'area' => 30.0,
        ]);

        Property::create([
            'landlord_id' => $landlord3->id,
            'title' => 'Family Home with Large Yard',
            'description' => 'Spacious family home with large yard perfect for children to play. Quiet neighborhood, close to schools and markets.',
            'type' => 'sale',
            'price' => 4200000,
            'status' => 'available',
            'address' => '777 Family Lane',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'country' => 'Philippines',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'area' => 180.0,
        ]);
    }
}

