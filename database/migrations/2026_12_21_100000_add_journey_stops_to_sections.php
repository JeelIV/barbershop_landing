<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A part name marks a stop on the scrolling journey; normal page sections have none.
        Schema::table('sections', function (Blueprint $table) {
            $table->string('part')->nullable()->after('key');
        });

        // The earlier chapters are replaced by the journey stops, which the seeder adds.
        DB::table('sections')->whereIn('key', ['hero', 'problem', 'booking', 'calendar', 'app', 'checkout', 'reports'])->delete();

        // Follow-up emails are not promoted until the product's repeat-sending fault is fixed.
        DB::table('features')->where('title', 'Follow-up emails')->update(['visible' => false]);
        DB::table('faqs')
            ->where('answer', 'Not today. Confirmations, invoices and follow-ups go by email.')
            ->update(['answer' => 'Not today. Confirmations and invoices go by email.']);
    }

    public function down(): void
    {
        Schema::table('sections', function (Blueprint $table) {
            $table->dropColumn('part');
        });
    }
};
