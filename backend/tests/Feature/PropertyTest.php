<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Landlord;
use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PropertyTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    protected function createApprovedLandlord(): User
    {
        $user = User::create([
            'name' => 'Test Landlord',
            'email' => 'landlord@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        $landlord = Landlord::create([
            'user_id' => $user->id,
            'status' => 'approved',
        ]);

        return $user;
    }

    public function test_approved_landlord_can_create_property()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/landlord/properties', [
            'title' => 'Test Property',
            'description' => 'A test property description',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test Street',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'id',
                'title',
                'description',
                'type',
                'price',
                'landlord_id'
            ]);

        $this->assertDatabaseHas('properties', [
            'title' => 'Test Property',
            'landlord_id' => $user->landlord->id,
        ]);
    }

    public function test_landlord_can_create_property_with_images()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $image1 = UploadedFile::fake()->image('property1.jpg', 800, 600);
        $image2 = UploadedFile::fake()->image('property2.jpg', 800, 600);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->post('/api/landlord/properties', [
            'title' => 'Property with Images',
            'description' => 'Test description',
            'type' => 'rent',
            'price' => 15000,
            'address' => '456 Test Ave',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'images' => [$image1, $image2],
        ]);

        $response->assertStatus(201);

        $property = Property::where('title', 'Property with Images')->first();
        $this->assertNotNull($property);
        $this->assertEquals(2, $property->images()->count());
    }

    public function test_landlord_can_update_property()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $property = Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'Original Title',
            'description' => 'Original description',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->putJson("/api/landlord/properties/{$property->id}", [
            'title' => 'Updated Title',
            'description' => 'Updated description',
            'type' => 'rent',
            'price' => 12000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response->assertStatus(200)
            ->assertJson(['title' => 'Updated Title']);

        $this->assertDatabaseHas('properties', [
            'id' => $property->id,
            'title' => 'Updated Title',
        ]);
    }

    public function test_landlord_can_add_images_to_existing_property()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $property = Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'Property Without Images',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $image = UploadedFile::fake()->image('new-image.jpg');

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->post("/api/landlord/properties/{$property->id}", [
            '_method' => 'PUT',
            'title' => 'Property Without Images',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
            'images' => [$image],
        ]);

        $response->assertStatus(200);

        $property->refresh();
        $this->assertEquals(1, $property->images()->count());
    }

    public function test_landlord_can_delete_property()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $property = Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'Property to Delete',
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
        ])->deleteJson("/api/landlord/properties/{$property->id}");

        $response->assertStatus(200);

        $this->assertDatabaseMissing('properties', [
            'id' => $property->id,
        ]);
    }

    public function test_pending_landlord_cannot_create_property()
    {
        $user = User::create([
            'name' => 'Pending Landlord',
            'email' => 'pending@test.com',
            'password' => bcrypt('password'),
            'role' => 'landlord',
        ]);

        Landlord::create([
            'user_id' => $user->id,
            'status' => 'pending',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/landlord/properties', [
            'title' => 'Test Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response->assertStatus(403)
            ->assertJson(['message' => 'Landlord not approved']);
    }

    public function test_public_can_view_available_properties()
    {
        $user = $this->createApprovedLandlord();
        $property = Property::create([
            'landlord_id' => $user->landlord->id,
            'title' => 'Public Property',
            'description' => 'Test',
            'type' => 'rent',
            'price' => 10000,
            'status' => 'available',
            'address' => '123 Test St',
            'city' => 'Tacloban City',
            'state' => 'Leyte',
            'zip_code' => '6500',
        ]);

        $response = $this->getJson('/api/properties');

        $response->assertStatus(200)
            ->assertJsonFragment(['title' => 'Public Property']);
    }

    public function test_property_creation_requires_all_required_fields()
    {
        $user = $this->createApprovedLandlord();
        $token = $user->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/landlord/properties', [
            'title' => 'Incomplete Property',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['description', 'type', 'price', 'address', 'city', 'state', 'zip_code']);
    }
}

