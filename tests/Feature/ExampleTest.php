<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_help_and_about_pages_return_successful_responses(): void
    {
        $this->get('/bantuan')
            ->assertStatus(200)
            ->assertSee('application/ld+json', false)
            ->assertSee('FAQPage', false);

        $this->get('/tentang')
            ->assertStatus(200)
            ->assertSee('application/ld+json', false);
    }

    public function test_seo_sitemap_and_robots_routes_work(): void
    {
        $this->get('/sitemap.xml')
            ->assertStatus(200)
            ->assertHeader('Content-Type', 'application/xml; charset=utf-8')
            ->assertSee('<urlset', false)
            ->assertSee('/bantuan', false)
            ->assertSee('/tentang', false);

        $this->get('/robots.txt')
            ->assertStatus(200)
            ->assertHeader('Content-Type', 'text/plain; charset=utf-8')
            ->assertSee('Disallow: /superadmin', false)
            ->assertSee('/sitemap.xml', false);

        $this->get('/login')
            ->assertStatus(200)
            ->assertSee('noindex, nofollow', false);
    }
}
