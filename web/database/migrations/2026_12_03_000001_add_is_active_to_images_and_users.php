<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Every item in the dashboard can be switched off without deleting it:
 * - product images: hidden from the storefront (kept for later)
 * - staff users: can't sign in, and are signed out on their next request
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_images', fn (Blueprint $t) => $t->boolean('is_active')->default(true)->after('sort'));
        Schema::table('users', fn (Blueprint $t) => $t->boolean('is_active')->default(true)->after('password'));
    }

    public function down(): void
    {
        Schema::table('product_images', fn (Blueprint $t) => $t->dropColumn('is_active'));
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('is_active'));
    }
};
