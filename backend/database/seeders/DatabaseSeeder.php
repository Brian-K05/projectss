<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            LandlordSeeder::class,
            PropertySeeder::class,
            PropertyImageSeeder::class,
            RentalRequestSeeder::class,
            BidSeeder::class,
        ]);
    }
}

