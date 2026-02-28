<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Landlord;
use App\Models\Property;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LandlordTest extends TestCase
{
    use RefreshDatabase;

    protected function createApprovedLandlord(): User
    {
        $user = User::create([
            'name' => 'Test Landlord',
            'email' => 'landlord@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        Landlord::create([
            'user_id' => $user->id,
            'status' => 'approved',
        ]);

        return $user;
    }

    public function test_landlord_can_view_their_properties()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'My Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/landlord/properties');

        $response->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonFragment(['title' => 'My Property']);
    }

    public function test_landlord_can_view_single_property()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $property = Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'Single Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson("/api/landlord/properties/{$property->id}");

        $response->assertStatus(200)
            ->assertJson(['title' => 'Single Property']);
    }

    public function test_landlord_cannot_view_other_landlord_properties()
    {
        $user1 = $this->createApprovedLandlord();
        $user2 = User::create([
            'name' => 'Other Landlord',
            'email' => 'other@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        Landlord::create([
            'user_id' => $user2->id,
            'status' => 'approved',
        ]);

        $property = Property::create([
            'landlord_id' => $user2->landlord->id,
            'title' => 'Other Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $token = $user1->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson("/api/landlord/properties/{$property->id}");

        $response->assertStatus(404);
    }
}

