<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        Schema::create('sections', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('admin_name');
            $table->string('time_label')->nullable();
            $table->string('title');
            $table->text('body')->nullable();
            $table->json('points')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('features', function (Blueprint $table) {
            $table->id();
            $table->string('icon')->default('check');
            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('tagline')->nullable();
            $table->unsignedInteger('setup_price')->default(0);
            $table->unsignedInteger('monthly_price')->default(0);
            $table->boolean('price_is_from')->default(false);
            $table->json('items')->nullable();
            $table->boolean('highlighted')->default(false);
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('offerings', function (Blueprint $table) {
            $table->id();
            $table->string('icon')->default('check');
            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('question');
            $table->text('answer');
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('shop')->nullable();
            $table->text('quote');
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('screenshots', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('alt');
            $table->string('image');
            $table->string('device')->default('desktop');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('visible')->default(true);
            $table->timestamps();
        });

        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('shop_name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->unsignedSmallInteger('barbers')->nullable();
            $table->text('message')->nullable();
            $table->string('status')->default('new');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->longText('body')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['pages', 'leads', 'screenshots', 'testimonials', 'faqs', 'offerings', 'plans', 'features', 'sections', 'settings'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
