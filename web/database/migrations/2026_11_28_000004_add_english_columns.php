<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', fn (Blueprint $t) => $t->string('name_en')->nullable()->after('name'));
        Schema::table('products', function (Blueprint $t) {
            $t->string('name_en')->nullable()->after('name');
            $t->string('material_en')->nullable()->after('material');
            $t->text('description_en')->nullable()->after('description');
        });
        Schema::table('product_variants', fn (Blueprint $t) => $t->string('color_en')->nullable()->after('color'));
        Schema::table('governorates', fn (Blueprint $t) => $t->string('name_en')->nullable()->after('name'));
    }

    public function down(): void
    {
        Schema::table('categories', fn (Blueprint $t) => $t->dropColumn('name_en'));
        Schema::table('products', fn (Blueprint $t) => $t->dropColumn(['name_en', 'material_en', 'description_en']));
        Schema::table('product_variants', fn (Blueprint $t) => $t->dropColumn('color_en'));
        Schema::table('governorates', fn (Blueprint $t) => $t->dropColumn('name_en'));
    }
};
