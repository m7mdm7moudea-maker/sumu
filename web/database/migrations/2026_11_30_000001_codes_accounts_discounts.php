<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * - products.code_prefix → products.code (the product code, unique; colour SKUs are CODE-001…)
 * - categories.code_prefix: the prefix suggested for auto codes (KHM, NQB, DRS, SKR, ACC)
 * - customers become accounts: phone + password (nullable = guest), phone verification, temporary password flag
 * - orders.discount_reason
 */
return new class extends Migration
{
    private const CATEGORY_PREFIX = ['khimar' => 'KHM', 'niqab' => 'NQB', 'dresses' => 'DRS', 'skirts' => 'SKR', 'accessories' => 'ACC'];

    public function up(): void
    {
        Schema::table('products', fn (Blueprint $t) => $t->renameColumn('code_prefix', 'code'));
        foreach (DB::table('products')->whereNull('code')->orWhere('code', '')->pluck('id') as $id) {
            DB::table('products')->where('id', $id)->update(['code' => 'P'.$id]);
        }
        // duplicates (should not exist, but never fail a deploy on them)
        foreach (DB::table('products')->select('code')->groupBy('code')->havingRaw('count(*) > 1')->pluck('code') as $code) {
            foreach (DB::table('products')->where('code', $code)->orderBy('id')->skip(1)->take(PHP_INT_MAX)->pluck('id') as $id) {
                DB::table('products')->where('id', $id)->update(['code' => $code.'-'.$id]);
            }
        }
        Schema::table('products', fn (Blueprint $t) => $t->unique('code'));

        Schema::table('categories', fn (Blueprint $t) => $t->string('code_prefix', 10)->nullable()->after('slug'));
        foreach (self::CATEGORY_PREFIX as $slug => $prefix) {
            DB::table('categories')->where('slug', $slug)->update(['code_prefix' => $prefix]);
        }

        Schema::table('customers', function (Blueprint $t) {
            $t->string('password')->nullable()->after('phone_alt');
            $t->boolean('password_is_temporary')->default(false)->after('password');
            $t->timestamp('phone_verified_at')->nullable()->after('password_is_temporary');
            $t->string('verify_code', 8)->nullable()->after('phone_verified_at');
            $t->timestamp('registered_at')->nullable()->after('verify_code');
            $t->timestamp('last_login_at')->nullable()->after('registered_at');
            $t->rememberToken();
        });

        Schema::table('orders', fn (Blueprint $t) => $t->string('discount_reason')->nullable()->after('discount'));
    }

    public function down(): void
    {
        Schema::table('orders', fn (Blueprint $t) => $t->dropColumn('discount_reason'));
        Schema::table('customers', fn (Blueprint $t) => $t->dropColumn([
            'password', 'password_is_temporary', 'phone_verified_at', 'verify_code', 'registered_at', 'last_login_at', 'remember_token',
        ]));
        Schema::table('categories', fn (Blueprint $t) => $t->dropColumn('code_prefix'));
        Schema::table('products', function (Blueprint $t) {
            $t->dropUnique(['code']);
            $t->renameColumn('code', 'code_prefix');
        });
    }
};
