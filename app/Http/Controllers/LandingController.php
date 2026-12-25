<?php

namespace App\Http\Controllers;

use App\Models\Page;
use App\Support\Site;

class LandingController extends Controller
{
    public function index()
    {
        // Whoever runs the site also sees how a part looks that is still empty for visitors.
        return view('landing', Site::content() + ['preview' => app()->isLocal() || auth()->check()]);
    }

    public function page(string $slug)
    {
        return view('legal', [
            'page' => Page::where('slug', $slug)->firstOrFail(),
            'settings' => Site::content()['settings'],
        ]);
    }

    public function sitemap()
    {
        $urls = collect(['/', '/privacy', '/terms'])
            ->map(fn (string $path) => '<url><loc>'.e(url($path)).'</loc></url>')
            ->implode('');

        return response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'.$urls.'</urlset>')
            ->header('Content-Type', 'application/xml');
    }
}
