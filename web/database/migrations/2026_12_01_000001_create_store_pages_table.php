<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Policy / info pages (returns, shipping, privacy…) written from the dashboard. Site-aware like page_layouts. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_pages', function (Blueprint $table) {
            $table->id();
            $table->string('site', 40)->default('sumu');
            $table->string('slug', 100);
            $table->string('title');
            $table->string('title_en')->nullable();
            $table->text('body')->nullable();
            $table->text('body_en')->nullable();
            $table->boolean('is_published')->default(false);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
            $table->unique(['site', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_pages');
    }
};
