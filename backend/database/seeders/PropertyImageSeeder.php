<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Database\Seeder;

class PropertyImageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $properties = Property::all();

        foreach ($properties as $property) {
            // Add 2-4 placeholder images per property
            $imageCount = rand(2, 4);
            
            for ($i = 0; $i < $imageCount; $i++) {
                PropertyImage::create([
                    'property_id' => $property->id,
                    'image_path' => "properties/placeholder-{$property->id}-{$i}.jpg",
                    'order' => $i,
                ]);
            }
        }
    }
}

