<?php

return [
    'name_ar' => 'سُمو',
    'tagline' => 'هُويةٌ تسمو بكِ',
    'whatsapp' => env('STORE_WHATSAPP'),
    'phone' => env('STORE_PHONE'),
    'instapay' => env('STORE_INSTAPAY'),
    'vodafone_cash' => env('STORE_VODAFONE_CASH'),
    'facebook' => env('STORE_FACEBOOK'),
    'instagram' => env('STORE_INSTAGRAM'),
    'pixel_id' => env('FB_PIXEL_ID'),
    // Max quantity per order line, to block junk orders.
    'max_qty' => 10,
    // Storefront design: royal | edition | noir — picked in the dashboard. The visitor switcher is off
    // unless the owner turns it on from the dashboard (settings → design).
    // The developer / project owner account (OWNER_EMAIL in .env): full access, invisible inside the dashboard.
    'developer_email' => env('OWNER_EMAIL'),

    'theme' => env('STORE_THEME', 'edition'),
    'theme_switcher' => (bool) env('STORE_THEME_SWITCHER', false),
];
