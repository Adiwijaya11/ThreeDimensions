<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_page_can_be_rendered(): void
    {
        $response = $this->get(route('login'));

        $response->assertOk();
    }

    public function test_register_page_can_be_rendered(): void
    {
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_user_can_register_with_profile_fields_and_optional_address(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Raka Pratama',
            'email' => 'raka@threedimensions.test',
            'birth_date' => '2000-05-14',
            'phone' => '081234567890',
            'address' => '',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('home'));
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'raka@threedimensions.test',
            'phone' => '081234567890',
            'address' => null,
        ]);
    }

    public function test_user_can_login_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'nadia@threedimensions.test',
            'password' => 'secret123',
        ]);

        $response = $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('home'));
        $this->assertAuthenticatedAs($user);
    }

    public function test_user_cannot_login_with_invalid_password(): void
    {
        $user = User::factory()->create([
            'password' => 'secret123',
        ]);

        $response = $this->from(route('login'))->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors(['email', 'password']);
        $this->assertGuest();
    }

    public function test_forgot_password_page_can_be_rendered(): void
    {
        $response = $this->get(route('password.request'));

        $response->assertOk();
    }

    public function test_google_auth_route_redirects_cleanly_when_unconfigured(): void
    {
        config([
            'services.google.client_id' => '',
            'services.google.client_secret' => '',
        ]);

        $response = $this->get(route('auth.google'));

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('googleNotice');
    }

    public function test_authenticated_user_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('home'));
        $this->assertGuest();
    }

    public function test_cancelled_intended_redirect_is_cleared_when_guest_browses_other_pages(): void
    {
        $user = User::factory()->create([
            'password' => 'secret123',
        ]);

        // Guest tries to open /cart -> redirected to /login with url.intended = /cart
        $this->get(route('cart.index'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('url.intended');

        // Guest cancels login and returns to homepage to browse
        $this->get(route('home'))
            ->assertOk()
            ->assertSessionMissing('url.intended');

        // Later user logs in from homepage -> should go to home, NOT back to /cart
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertRedirect(route('home'));
    }

    public function test_fresh_login_clears_stale_intended_url(): void
    {
        $user = User::factory()->create([
            'password' => 'secret123',
        ]);

        $this->get(route('cart.index'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('url.intended');

        // Opening /login?fresh=1 clears stale url.intended
        $this->get(route('login', ['fresh' => 1]))
            ->assertOk()
            ->assertSessionMissing('url.intended');

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'secret123',
        ])->assertRedirect(route('home'));
    }

    public function test_google_oauth_redirect_and_callback_creates_and_authenticates_user(): void
    {
        config([
            'services.google.client_id' => 'test-google-client-id',
            'services.google.client_secret' => 'test-google-client-secret',
            'services.google.redirect' => 'http://localhost/auth/google/callback',
        ]);

        // 1. Redirect to Google Consent URL and store CSRF state in session
        $redirectRes = $this->get(route('auth.google'));
        $redirectRes->assertRedirect();
        $location = (string) $redirectRes->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $location);
        $state = (string) session('google_oauth_state');
        $this->assertNotEmpty($state);

        // 2. Invalid state must be rejected
        $this->get(route('auth.google.callback', ['code' => 'abc', 'state' => 'wrong-state']))
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors('email');
        $this->assertGuest();

        // 3. Re-seed state and mock Google token + userinfo endpoints
        $this->get(route('auth.google'));
        $validState = (string) session('google_oauth_state');

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response([
                'access_token' => 'google-access-token-123',
                'token_type' => 'Bearer',
            ], 200),
            'https://www.googleapis.com/oauth2/v3/userinfo' => Http::response([
                'sub' => '10987654321',
                'name' => 'Budi Santoso',
                'email' => 'Budi.Google@example.com',
                'email_verified' => true,
            ], 200),
        ]);

        $this->get(route('auth.google.callback', [
            'code' => 'auth-code-xyz',
            'state' => $validState,
        ]))->assertRedirect(route('profile.complete'));

        // User is NOT logged in and NOT created in DB yet until form is submitted
        $this->assertGuest();
        $this->assertDatabaseMissing('users', [
            'email' => 'budi.google@example.com',
        ]);

        // 4. Complete profile form creates user, logs in, and redirects to home
        $this->get(route('profile.complete'))->assertOk();

        $this->post(route('profile.complete.store'), [
            'phone' => '081234567890',
            'birth_date' => '1999-08-17',
            'address' => 'Jakarta Selatan',
        ])->assertRedirect(route('home'));

        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'budi.google@example.com',
            'name' => 'Budi Santoso',
            'phone' => '081234567890',
            'address' => 'Jakarta Selatan',
        ]);
    }

    public function test_cancelling_google_complete_profile_aborts_registration_without_creating_user(): void
    {
        config([
            'services.google.client_id' => 'test-google-client-id',
            'services.google.client_secret' => 'test-google-client-secret',
            'services.google.redirect' => 'http://localhost/auth/google/callback',
        ]);

        $this->get(route('auth.google'));
        $validState = (string) session('google_oauth_state');

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response([
                'access_token' => 'google-access-token-456',
            ], 200),
            'https://www.googleapis.com/oauth2/v3/userinfo' => Http::response([
                'name' => 'Siti Batal',
                'email' => 'siti.batal@example.com',
                'email_verified' => true,
            ], 200),
        ]);

        $this->get(route('auth.google.callback', [
            'code' => 'auth-code-cancel',
            'state' => $validState,
        ]))->assertRedirect(route('profile.complete'));

        // User cancels registration -> returns home, session cleared, no DB user created
        $this->post(route('profile.complete.cancel'))
            ->assertRedirect(route('home'))
            ->assertSessionMissing('google_pending_registration');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', [
            'email' => 'siti.batal@example.com',
        ]);
    }
}
