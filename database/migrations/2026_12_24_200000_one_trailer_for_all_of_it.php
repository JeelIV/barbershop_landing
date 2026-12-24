<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* The four small trailers go: the one that starts by itself now shows the barber app and the owner view too. */
    public function up(): void
    {
        DB::table('sections')->where('part', 'trailers')->delete();

        $trailer = DB::table('sections')->where('key', 'trailer')->first();
        if ($trailer) {
            $lines = preg_split('/\R+/', trim((string) $trailer->body));
            /* Lines the admin has written stay; the two new scenes get theirs. */
            if (count($lines) === 4) {
                $lines[3] = $lines[3] === 'And it lands on your calendar.' ? 'It lands on your calendar.' : $lines[3];
                array_push($lines, 'Your barber sees who is next.', 'You see today’s money, and who earned it.');
            }
            DB::table('sections')->where('id', $trailer->id)->update([
                'admin_name' => 'Opening: the trailer', 'body' => implode("\n", $lines), 'updated_at' => now(),
            ]);
        }

        Cache::forget('site.content');
    }
};
