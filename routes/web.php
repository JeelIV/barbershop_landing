<?php

use App\Http\Controllers\LandingController;
use App\Http\Controllers\LeadController;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingController::class, 'index'])->name('home');
Route::get('/sitemap.xml', [LandingController::class, 'sitemap']);
Route::get('/{slug}', [LandingController::class, 'page'])->whereIn('slug', ['privacy', 'terms'])->name('page');
Route::post('/demo', [LeadController::class, 'store'])->middleware('throttle:5,1')->name('demo');
