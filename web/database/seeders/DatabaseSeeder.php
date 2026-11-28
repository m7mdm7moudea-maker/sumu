<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([GovernorateSeeder::class, CatalogSeeder::class, MediaSeeder::class, EnglishNamesSeeder::class, StorePagesSeeder::class, ReviewsSeeder::class]);

        User::updateOrCreate(['email' => env('ADMIN_EMAIL', 'admin@sumu.test')], [
            'name' => 'Sumu Admin',
            'role' => 'owner',
            'password' => bcrypt(env('ADMIN_PASSWORD', 'password')),
            'email_verified_at' => now(),
        ]);

        $this->call(RolesAndPermissionsSeeder::class);

        // The project owner / developer account (full access). Credentials live only in .env (OWNER_*), never in git.
        // Created once and always kept as owner; a password changed later from the profile page is not overwritten.
        if (env('OWNER_EMAIL') && env('OWNER_PASSWORD')) {
            $owner = User::firstOrCreate(['email' => env('OWNER_EMAIL')], [
                'name' => env('OWNER_NAME', 'Owner'),
                'role' => 'owner',
                'password' => bcrypt(env('OWNER_PASSWORD')),
                'email_verified_at' => now(),
            ]);
            if (! $owner->hasRole('owner')) {
                $owner->assignRole('owner');
            }
        }
    }
}
