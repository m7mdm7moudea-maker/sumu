<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([GovernorateSeeder::class, CatalogSeeder::class, MediaSeeder::class, EnglishNamesSeeder::class, StorePagesSeeder::class]);

        User::updateOrCreate(['email' => env('ADMIN_EMAIL', 'admin@sumu.test')], [
            'name' => 'Sumu Admin',
            'role' => 'owner',
            'password' => bcrypt(env('ADMIN_PASSWORD', 'password')),
            'email_verified_at' => now(),
        ]);

        $this->call(RolesAndPermissionsSeeder::class);
    }
}
