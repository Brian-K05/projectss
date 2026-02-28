<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Landlord;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected function createAdmin(): User
    {
        return User::create([
            'name' => 'Admin User',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);
    }

    protected function createPendingLandlord(): User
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

        return $user;
    }

    public function test_admin_can_view_pending_landlords()
    {
        $admin = $this->createAdmin();
        $this->createPendingLandlord();
        $token = $admin->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/admin/landlords/pending');

        $response->assertStatus(200)
            ->assertJsonCount(1);
    }

    public function test_admin_can_approve_landlord()
    {
        $admin = $this->createAdmin();
        $landlordUser = $this->createPendingLandlord();
        $token = $admin->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson("/api/admin/landlords/{$landlordUser->landlord->id}/approve");

        $response->assertStatus(200);

        $this->assertDatabaseHas('landlords', [
            'id' => $landlordUser->landlord->id,
            'status' => 'approved',
        ]);
    }

    public function test_admin_can_reject_landlord()
    {
        $admin = $this->createAdmin();
        $landlordUser = $this->createPendingLandlord();
        $token = $admin->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson("/api/admin/landlords/{$landlordUser->landlord->id}/reject", [
            'reason' => 'Incomplete documentation',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('landlords', [
            'id' => $landlordUser->landlord->id,
            'status' => 'rejected',
        ]);
    }

    public function test_admin_can_view_all_users()
    {
        $admin = $this->createAdmin();
        $this->createPendingLandlord();
        $token = $admin->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/admin/users');

        $response->assertStatus(200)
            ->assertJsonCount(2); // Admin + Landlord
    }

    public function test_non_admin_cannot_access_admin_routes()
    {
        $tenant = User::create([
            'name' => 'Tenant',
            'email' => 'tenant@test.com',
            'password' => bcrypt('password'),
            'role' => 'tenant',
        ]);

        $token = $tenant->createToken('auth_token')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/admin/landlords/pending');

        $response->assertStatus(403);
    }
}

