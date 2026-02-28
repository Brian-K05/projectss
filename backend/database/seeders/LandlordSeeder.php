<?php

namespace Database\Seeders;

use App\Models\Landlord;
use App\Models\User;
use Illuminate\Database\Seeder;

class LandlordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Approved Landlords
        $landlord1 = User::where('email', 'maria.santos@example.com')->first();
        Landlord::create([
            'user_id' => $landlord1->id,
            'status' => 'approved',
        ]);

        $landlord2 = User::where('email', 'juan.delacruz@example.com')->first();
        Landlord::create([
            'user_id' => $landlord2->id,
            'status' => 'approved',
        ]);

        $landlord3 = User::where('email', 'ana.garcia@example.com')->first();
        Landlord::create([
            'user_id' => $landlord3->id,
            'status' => 'approved',
        ]);

        // Pending Landlord
        $pendingLandlord = User::where('email', 'carlos.reyes@example.com')->first();
        Landlord::create([
            'user_id' => $pendingLandlord->id,
            'status' => 'pending',
        ]);

        // Rejected Landlord
        $rejectedLandlord = User::where('email', 'pedro.martinez@example.com')->first();
        Landlord::create([
            'user_id' => $rejectedLandlord->id,
            'status' => 'rejected',
            'rejection_reason' => 'Incomplete documentation provided.',
        ]);
    }
}

