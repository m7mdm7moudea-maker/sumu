<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

/**
 * Visual-editor storage. One row per (site, page, theme) holding the whole section list as JSON:
 * `draft` is what editors work on, `published` is what visitors see (null = the theme's built-in default).
 * `site` is there from day one for the planned second storefront.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_layouts', function (Blueprint $table) {
            $table->id();
            $table->string('site', 40)->default('sumu');
            $table->string('page', 60);
            $table->string('theme', 40);
            $table->json('draft')->nullable();
            $table->json('published')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['site', 'page', 'theme']);
        });

        Schema::create('page_layout_revisions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('page_layout_id')->constrained()->cascadeOnDelete();
            $table->json('sections');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('created_at')->nullable();
        });

        // existing installs get the new permission without re-seeding (owners have it via Gate::before)
        if (Schema::hasTable('permissions')) {
            Permission::findOrCreate('content.manage', 'web');
            app(PermissionRegistrar::class)->forgetCachedPermissions();
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('page_layout_revisions');
        Schema::dropIfExists('page_layouts');
    }
};
