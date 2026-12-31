<?php

namespace Tests\Feature;

use App\Models\PaymentSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SuperadminSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_view_real_diagnostics_and_save_site_settings(): void
    {
        $admin = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($admin)
            ->get(route('superadmin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Admin/Dashboard')
                ->has('siteSettings.site_name')
                ->has('systemDiagnostics.phpVersion')
                ->has('systemDiagnostics.laravelVersion')
                ->has('systemDiagnostics.dbConnection')
            );

        $this->actingAs($admin)
            ->post(route('superadmin.settings.site'), [
                'site_name' => 'ThreeDimensions Pro',
                'site_tagline' => 'Studio Aset 3D Terbaik',
                'support_email' => 'cs@threedimensions.id',
                'support_whatsapp' => '628123456789',
                'default_license' => 'Extended Commercial',
                'allow_registration' => false,
                'auto_optimize_thumbnails' => true,
            ])
            ->assertRedirect('/superadmin#settings');

        $saved = PaymentSetting::loadSiteSettings();
        $this->assertSame('ThreeDimensions Pro', $saved['site_name']);
        $this->assertFalse($saved['allow_registration']);

        // Registration must now be blocked for guests when allow_registration is false
        auth()->logout();
        $this->post(route('register.store'), [
            'name' => 'Blocked User',
            'email' => 'blocked@threedimensions.test',
            'birth_date' => '2000-01-01',
            'phone' => '081234567890',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseMissing('users', ['email' => 'blocked@threedimensions.test']);
    }

    public function test_superadmin_can_update_own_profile_password_and_run_maintenance(): void
    {
        $admin = User::factory()->create([
            'role' => 'superadmin',
            'password' => 'oldpassword123',
        ]);

        // Wrong current password is rejected
        $this->actingAs($admin)
            ->post(route('superadmin.settings.profile'), [
                'name' => 'Admin Updated',
                'email' => $admin->email,
                'current_password' => 'wrongpass',
                'new_password' => 'newpassword123',
                'new_password_confirmation' => 'newpassword123',
            ])
            ->assertSessionHasErrors('current_password');

        // Valid current password updates name and password
        $this->actingAs($admin)
            ->post(route('superadmin.settings.profile'), [
                'name' => 'Admin Updated',
                'email' => $admin->email,
                'current_password' => 'oldpassword123',
                'new_password' => 'newpassword123',
                'new_password_confirmation' => 'newpassword123',
            ])
            ->assertRedirect('/superadmin#settings');

        $fresh = $admin->fresh();
        $this->assertSame('Admin Updated', $fresh->name);
        $this->assertTrue(Hash::check('newpassword123', (string) $fresh->password));

        // Maintenance action
        $this->actingAs($admin)
            ->post(route('superadmin.settings.maintenance'), [
                'action' => 'clear_cache',
            ])
            ->assertRedirect('/superadmin#settings');
    }
}
