<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin User
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'phone' => '+639123456789',
        ]);

        // Approved Landlords
        $landlord1 = User::create([
            'name' => 'Maria Santos',
            'email' => 'maria.santos@example.com',
            'password' => Hash::make('password'),
            'role' => 'landlord',
            'phone' => '+639123456790',
        ]);

        $landlord2 = User::create([
            'name' => 'Juan Dela Cruz',
            'email' => 'juan.delacruz@example.com',
            'password' => Hash::make('password'),
            'role' => 'landlord',
            'phone' => '+639123456791',
        ]);

        $landlord3 = User::create([
            'name' => 'Ana Garcia',
            'email' => 'ana.garcia@example.com',
            'password' => Hash::make('password'),
            'role' => 'landlord',
            'phone' => '+639123456792',
        ]);

        // Pending Landlord
        $pendingLandlord = User::create([
            'name' => 'Carlos Reyes',
            'email' => 'carlos.reyes@example.com',
            'password' => Hash::make('password'),
            'role' => 'landlord',
            'phone' => '+639123456793',
        ]);

        // Rejected Landlord
        $rejectedLandlord = User::create([
            'name' => 'Pedro Martinez',
            'email' => 'pedro.martinez@example.com',
            'password' => Hash::make('password'),
            'role' => 'landlord',
            'phone' => '+639123456794',
        ]);

        // Tenants
        User::create([
            'name' => 'John Smith',
            'email' => 'john.smith@example.com',
            'password' => Hash::make('password'),
            'role' => 'tenant',
            'phone' => '+639123456795',
        ]);

        User::create([
            'name' => 'Sarah Johnson',
            'email' => 'sarah.johnson@example.com',
            'password' => Hash::make('password'),
            'role' => 'tenant',
            'phone' => '+639123456796',
        ]);

        User::create([
            'name' => 'Michael Brown',
            'email' => 'michael.brown@example.com',
            'password' => Hash::make('password'),
            'role' => 'tenant',
            'phone' => '+639123456797',
        ]);

        User::create([
            'name' => 'Emily Davis',
            'email' => 'emily.davis@example.com',
            'password' => Hash::make('password'),
            'role' => 'tenant',
            'phone' => '+639123456798',
        ]);

        User::create([
            'name' => 'David Wilson',
            'email' => 'david.wilson@example.com',
            'password' => Hash::make('password'),
            'role' => 'tenant',
            'phone' => '+639123456799',
        ]);
    }
}

