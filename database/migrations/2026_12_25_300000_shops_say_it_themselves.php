<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/* A section of its own for what shops say: who said it, their photo and where to find their shop. */
return new class extends Migration
{
    private const NEW = ['role', 'city', 'highlight', 'photo', 'website', 'permission'];

    public function up(): void
    {
        Schema::table('testimonials', function (Blueprint $table) {
            $table->string('role', 60)->nullable()->after('name');
            $table->string('city', 80)->nullable()->after('shop');
            $table->string('highlight', 160)->nullable()->after('quote');
            $table->string('photo')->nullable()->after('highlight');
            $table->string('website')->nullable()->after('photo');
            $table->boolean('permission')->default(false)->after('website');
        });

        /* The old form asked for permission in words, so whatever was on the page had it. */
        DB::table('testimonials')->where('visible', true)->update(['permission' => true]);

        if (DB::table('sections')->where('key', 'products')->exists()) { // an empty database: the seeder writes the content
            DB::table('sections')->insertOrIgnore([
                'key' => 'reviews', 'admin_name' => 'What shops say', 'title' => 'Hear it from other shops.', 'sort' => 75,
                'body' => 'Their shops, their words.', 'visible' => true, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        Cache::forget('site.content');
    }

    public function down(): void
    {
        DB::table('sections')->where('key', 'reviews')->delete();
        Schema::table('testimonials', fn (Blueprint $table) => $table->dropColumn(self::NEW));
        Cache::forget('site.content');
    }
};
