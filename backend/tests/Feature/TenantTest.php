<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Landlord;
use App\Models\Property;
use App\Models\RentalRequest;
use App\Models\Bid;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantTest extends TestCase
{
    use RefreshDatabase;

    protected function createTenant(): User
    {
        return User::create([
            'name' => 'Test Tenant',
            'email' => 'tenant@test.com',
            'password' => bcrypt('password'),
            'role' => 'tenant',
        ]);
    }

    protected function createProperty(): Property
    {
        $landlord = User::create([
            'name' => 'Landlord',
            'email' => 'landlord@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        $landlordRecord = Landlord::create([
            'user_id' => $landlord->id,
            'status' => 'approved',
        ]);

        return Property::create([
            'landlord_id' => $landlordRecord->id,
            'title' => 'Test Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'status' => 'available',
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);
    }

    public function test_tenant_can_submit_rental_request()
    {
        $tenant = $this->createTenant();
        $property = $this->createProperty();
        $token = $tenant->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/tenant/rental-requests', [
            'property_id' => $property->id,
            'message' => 'I would like to rent this property',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'id',
                'property_id',
                'tenant_id',
                'status'
            ]);

        $this->assertDatabaseHas('rental_requests', [
            'property_id' => $property->id,
            'tenant_id' => $tenant->id,
            'status' => 'pending',
        ]);
    }

    public function test_tenant_can_place_bid()
    {
        $tenant = $this->createTenant();
        $property = $this->createProperty();
        $property->update(['type' => 'sale']);
        $token = $tenant->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/tenant/bids', [
            'property_id' => $property->id,
            'amount' => 15000,
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'id',
                'property_id',
                'tenant_id',
                'amount',
                'status'
            ]);

        $this->assertDatabaseHas('bids', [
            'property_id' => $property->id,
            'tenant_id' => $tenant->id,
            'amount' => 15000,
            'status' => 'pending',
        ]);
    }

    public function test_tenant_can_view_their_rental_requests()
    {
        $tenant = $this->createTenant();
        $property = $this->createProperty();
        $token = $tenant->createToken('auth_token')->plainTextToken;

        RentalRequest::create([
            'tenant_id' => $tenant->id,
            'property_id' => $property->id,
            'status' => 'pending',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/tenant/my-requests');

        $response->assertStatus(200)
            ->assertJsonCount(1);
    }

    public function test_tenant_can_view_their_bids()
    {
        $tenant = $this->createTenant();
        $property = $this->createProperty();
        $property->update(['type' => 'sale']);
        $token = $tenant->createToken('auth_token')->plainTextToken;

        Bid::create([
            'tenant_id' => $tenant->id,
            'property_id' => $property->id,
            'amount' => 15000,
            'status' => 'pending',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/tenant/my-bids');

        $response->assertStatus(200)
            ->assertJsonCount(1);
    }

    public function test_landlord_cannot_submit_rental_request()
    {
        $landlord = User::create([
            'name' => 'Landlord',
            'email' => 'landlord@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        Landlord::create([
            'user_id' => $landlord->id,
            'status' => 'approved',
        ]);

        $property = $this->createProperty();
        $token = $landlord->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/tenant/rental-requests', [
            'property_id' => $property->id,
        ]);

        $response->assertStatus(403);
    }
}

