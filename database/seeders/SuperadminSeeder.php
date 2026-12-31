<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class SuperadminSeeder extends Seeder
{
    /**
     * Seed the Superadmin account from environment configuration.
     */
    public function run(): void
    {
        $email = config('auth.superadmin.email');
        $password = config('auth.superadmin.password');
        $name = config('auth.superadmin.name', 'Superadmin');

        if (! is_string($email) || $email === '' || ! is_string($password) || $password === '') {
            $this->command?->warn('SUPERADMIN_EMAIL atau SUPERADMIN_PASSWORD belum diisi di .env. Seeder dilewati.');

            return;
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => $password,
                'role' => 'superadmin',
            ],
        );

        $this->command?->info("Akun Superadmin ({$email}) berhasil disinkronkan dari .env.");
    }
}
