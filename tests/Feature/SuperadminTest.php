<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperadminTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_when_accessing_superadmin(): void
    {
        $response = $this->get(route('superadmin.dashboard'));

        $response->assertRedirect(route('login'));
    }

    public function test_regular_user_cannot_access_superadmin_dashboard(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $response = $this->actingAs($user)->get(route('superadmin.dashboard'));

        $response->assertForbidden();
    }

    public function test_superadmin_can_access_dashboard(): void
    {
        $superadmin = User::factory()->create([
            'name' => 'Superadmin ThreeDimensions',
            'role' => 'superadmin',
        ]);

        $response = $this->actingAs($superadmin)->get(route('superadmin.dashboard'));

        $response->assertOk();
    }

    public function test_superadmin_redirects_straight_to_dashboard_on_login(): void
    {
        $superadmin = User::factory()->create([
            'email' => 'admin-redirect@threedimensions.test',
            'password' => 'secret123',
            'role' => 'superadmin',
        ]);

        $response = $this->post(route('login.store'), [
            'email' => $superadmin->email,
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('superadmin.dashboard'));
        $this->assertAuthenticatedAs($superadmin);
    }

    public function test_superadmin_can_create_update_and_delete_user(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $createResponse = $this->actingAs($superadmin)->post(route('superadmin.users.store'), [
            'name' => 'Creator Baru',
            'email' => 'creator@threedimensions.test',
            'phone' => '081299998888',
            'role' => 'user',
            'password' => 'password123',
        ]);

        $createResponse->assertRedirect();
        $createdUser = User::where('email', 'creator@threedimensions.test')->firstOrFail();

        $updateResponse = $this->actingAs($superadmin)->patch(route('superadmin.users.update', $createdUser), [
            'name' => 'Creator Diubah',
            'email' => 'creator@threedimensions.test',
            'phone' => '081299998888',
            'role' => 'superadmin',
            'password' => '',
        ]);

        $updateResponse->assertRedirect();
        $this->assertSame('superadmin', $createdUser->fresh()->role);

        $deleteResponse = $this->actingAs($superadmin)->delete(route('superadmin.users.destroy', $createdUser));

        $deleteResponse->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $createdUser->id]);
    }

    public function test_superadmin_can_crud_categories_and_reject_duplicates(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $createResponse = $this->actingAs($superadmin)->post(route('superadmin.categories.store'), [
            'name' => 'Architecture',
        ]);

        $createResponse->assertRedirect();
        $this->assertDatabaseHas('categories', ['name' => 'Architecture']);

        $duplicateResponse = $this->actingAs($superadmin)->post(route('superadmin.categories.store'), [
            'name' => 'Architecture',
        ]);

        $duplicateResponse->assertSessionHasErrors('name');

        $category = Category::where('name', 'Architecture')->firstOrFail();

        $this->actingAs($superadmin)
            ->patch(route('superadmin.categories.update', $category), [
                'name' => 'Vehicles',
                'is_active' => false,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'name' => 'Vehicles',
            'is_active' => false,
        ]);

        $this->actingAs($superadmin)
            ->delete(route('superadmin.categories.destroy', $category))
            ->assertRedirect();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }
}
