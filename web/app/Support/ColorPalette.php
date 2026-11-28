<?php

namespace App\Support;

/** Maps Arabic fabric color names to swatch hex values (editable later from admin). */
class ColorPalette
{
    private const MAP = [
        'أسود' => '#111111',
        'اسود' => '#111111',
        'أبيض' => '#FFFFFF',
        'ابيض' => '#FFFFFF',
        'أوف وايت' => '#F4EFE6',
        'اوف وايت' => '#F4EFE6',
        'بيج' => '#D8C3A5',
        'كافيه' => '#8B6B4E',
        'كاشمير' => '#C9A98B',
        'رصاصي' => '#8E8E93',
        'برجاندي' => '#6D1A2A',
        'بترولي' => '#1F5560',
        'زيتي' => '#5B5E2E',
        'كحلي' => '#1B2340',
        'نبيتي' => '#5E1B2D',
        'موف' => '#9A7BA6',
        'بينك' => '#E8B4BC',
        'روز' => '#D9A0A5',
        'سيمون' => '#F0A58E',
        'منت' => '#A8D5BA',
        'لبني' => '#A9C8E2',
        'بني' => '#5C3D2E',
        'جملي' => '#B8865B',
        'هافان' => '#A38B74',
        'أخضر' => '#2E5E3E',
        'اخضر' => '#2E5E3E',
        'أزرق' => '#2B4C7E',
        'ازرق' => '#2B4C7E',
        'فيروزي' => '#3AA6A0',
        'ليموني' => '#E5DE7A',
        'مستردة' => '#C9A227',
        'طوبي' => '#A0522D',
        'زيتوني' => '#6B6B3A',
        'رمادي' => '#8E8E93',
        'فضي' => '#C0C0C0',
        'مينت' => '#A8D5BA',
        'لافندر' => '#B9A7D6',
        'بيبي بلو' => '#BFD7ED',
        'جراي' => '#9A9A9F',
        'بيبي روز' => '#F2C6CF',
        'زهري' => '#E58FA8',
        'جنزاري' => '#3E6B5C',
    ];

    public static function hex(string $color): ?string
    {
        $color = trim($color);

        return self::MAP[$color] ?? null;
    }
}
