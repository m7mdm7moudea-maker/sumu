<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * thumb_path: the 600px card rendition the browser makes before upload (null = use the full photo).
 * deleted_at: a deleted photo can be brought back with "تراجع"; files are purged a day later.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_images', function (Blueprint $t) {
            $t->string('thumb_path')->nullable()->after('path');
            $t->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('product_images', function (Blueprint $t) {
            $t->dropColumn('thumb_path');
            $t->dropSoftDeletes();
        });
    }
};
