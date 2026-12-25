<?php

return [
    // Used until a value is saved from Admin > Site settings.
    'defaults' => [
        'brand_name' => 'ChairThread',
        'logo' => null,
        'seo_title' => 'ChairThread: booking website, front desk and barber app',
        'seo_description' => 'Online booking for your clients, a front desk for your shop and an app for your barbers, under your own shop name.',
        'share_image' => null,
        'cta_label' => 'Book a demo',
        'contact_email' => null,
        'contact_phone' => null,
        'whatsapp' => null,
        'instagram_url' => null,
        'facebook_url' => null,
        'lead_notify_email' => null,
        'demo_times' => '9:00 AM, 11:00 AM, 1:00 PM, 3:00 PM, 5:00 PM, 7:00 PM',
        'demo_days_off' => ['0'], // days of the week without demos: 0 is Sunday
        'iphone_status' => 'available',
        'show_pricing' => true,
        'show_calculator' => false,
        'calculator_default' => 115,
        'sales_tax_rate' => 8,
        'analytics_script_url' => null,
    ],

    // Shown, marked as a sample, only to whoever runs the site and only while there is no real review.
    // The words are no reviews: they say what to ask a shop for.
    'sample_reviews' => [
        ['name' => 'First name, last name', 'role' => 'Owner', 'shop' => 'Their shop', 'city' => 'City', 'website' => null, 'photo' => null,
            'quote' => 'Ask them: how many bookings came in last week while your shop was closed?', 'highlight' => 'while your shop was closed'],
        ['name' => 'First name, last name', 'role' => 'Barber', 'shop' => 'Their shop', 'city' => 'City', 'website' => null, 'photo' => 'img/extras/pay.webp',
            'quote' => 'Ask them: what did payday look like before, and what does it look like now?', 'highlight' => 'what does it look like now'],
        ['name' => 'First name, last name', 'role' => 'Owner', 'shop' => 'Their shop', 'city' => 'City', 'website' => null, 'photo' => 'img/extras/commission.webp',
            'quote' => 'Ask them: what is the one thing you would not go back to?', 'highlight' => 'the one thing'],
    ],
];
