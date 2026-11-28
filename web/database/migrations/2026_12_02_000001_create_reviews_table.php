<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Customer reviews managed from the dashboard: a screenshot of a message, or a written opinion.
 * Site-aware like store_pages / page_layouts. Featured ones appear in the home page's reviews section.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->string('site', 40)->default('sumu');
            $table->string('kind', 12)->default('text'); // screenshot | text
            $table->string('image')->nullable();
            $table->string('name')->nullable();
            $table->string('name_en')->nullable();
            $table->string('city')->nullable();
            $table->string('city_en')->nullable();
            $table->text('body')->nullable();
            $table->text('body_en')->nullable();
            $table->unsignedTinyInteger('rating')->nullable();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_published')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
            $table->index(['site', 'is_published', 'is_featured', 'sort']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
