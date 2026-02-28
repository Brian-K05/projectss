<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\RentalRequest;
use App\Models\User;
use Illuminate\Database\Seeder;

class RentalRequestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tenants = User::where('role', 'tenant')->get();
        $rentalProperties = Property::where('type', 'rent')
            ->where('status', 'available')
            ->take(3)
            ->get();

        if ($rentalProperties->count() > 0 && $tenants->count() > 0) {
            // Pending request
            RentalRequest::create([
                'tenant_id' => $tenants[0]->id,
                'property_id' => $rentalProperties[0]->id,
                'status' => 'pending',
                'message' => 'I am very interested in this property. I am a responsible tenant with stable income.',
            ]);

            // Accepted request
            if ($rentalProperties->count() > 1) {
                RentalRequest::create([
                    'tenant_id' => $tenants[1]->id,
                    'property_id' => $rentalProperties[1]->id,
                    'status' => 'accepted',
                    'message' => 'This property looks perfect for my needs. I can move in immediately.',
                ]);
            }

            // Rejected request
            if ($rentalProperties->count() > 2) {
                RentalRequest::create([
                    'tenant_id' => $tenants[2]->id,
                    'property_id' => $rentalProperties[2]->id,
                    'status' => 'rejected',
                    'message' => 'I would like to rent this property.',
                    'rejection_reason' => 'Property already rented to another tenant.',
                ]);
            }
        }
    }
}

