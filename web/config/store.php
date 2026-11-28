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
    // Storefront design: royal | editorial | minimal | noir. The switcher lets the client compare.
    'theme' => env('STORE_THEME', 'royal'),
    'theme_switcher' => (bool) env('STORE_THEME_SWITCHER', true),
];
