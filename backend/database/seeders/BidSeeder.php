<?php

namespace Database\Seeders;

use App\Models\Bid;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;

class BidSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tenants = User::where('role', 'tenant')->get();
        $saleProperties = Property::where('type', 'sale')
            ->where('status', 'available')
            ->take(3)
            ->get();

        if ($saleProperties->count() > 0 && $tenants->count() > 0) {
            // Pending bid (above asking price)
            Bid::create([
                'tenant_id' => $tenants[0]->id,
                'property_id' => $saleProperties[0]->id,
                'amount' => $saleProperties[0]->price + 100000,
                'status' => 'pending',
            ]);

            // Accepted bid
            if ($saleProperties->count() > 1) {
                Bid::create([
                    'tenant_id' => $tenants[1]->id,
                    'property_id' => $saleProperties[1]->id,
                    'amount' => $saleProperties[1]->price + 50000,
                    'status' => 'accepted',
                ]);
            }

            // Rejected bid
            if ($saleProperties->count() > 2) {
                Bid::create([
                    'tenant_id' => $tenants[2]->id,
                    'property_id' => $saleProperties[2]->id,
                    'amount' => $saleProperties[2]->price + 200000,
                    'status' => 'rejected',
                    'rejection_reason' => 'Bid amount below market value.',
                ]);
            }
        }
    }
}

