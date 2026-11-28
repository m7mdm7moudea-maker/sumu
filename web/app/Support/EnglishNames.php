<?php

namespace App\Support;

/** English names for catalog data that originally came in Arabic only. */
class EnglishNames
{
    public const CATEGORIES = ['khimar' => 'Khimars', 'niqab' => 'Niqabs', 'dresses' => 'Dresses', 'skirts' => 'Skirts'];

    public const PRODUCTS = [
        'khimar-round' => ['Round Khimar', null],
        'khimar-triangle' => ['Triangle Khimar', null],
        'dress-two-piece' => ['Two-Piece Dress', 'Royal crepe'],
    ];

    public const COLORS = [
        'أسود' => 'Black', 'اسود' => 'Black', 'أبيض' => 'White', 'ابيض' => 'White', 'أوف وايت' => 'Off-white', 'اوف وايت' => 'Off-white',
        'بيج' => 'Beige', 'كافيه' => 'Café', 'كاشمير' => 'Cashmere', 'رصاصي' => 'Slate grey', 'برجاندي' => 'Burgundy', 'بترولي' => 'Petrol',
        'زيتي' => 'Olive', 'كحلي' => 'Navy', 'نبيتي' => 'Wine', 'موف' => 'Mauve', 'بينك' => 'Pink', 'روز' => 'Dusty rose', 'سيمون' => 'Salmon',
        'منت' => 'Mint', 'مينت' => 'Mint', 'لبني' => 'Sky blue', 'بني' => 'Brown', 'جملي' => 'Camel', 'هافان' => 'Havana', 'أخضر' => 'Green',
        'اخضر' => 'Green', 'أزرق' => 'Blue', 'ازرق' => 'Blue', 'فيروزي' => 'Turquoise', 'ليموني' => 'Lemon', 'مستردة' => 'Mustard', 'طوبي' => 'Brick',
        'زيتوني' => 'Olive', 'رمادي' => 'Grey', 'فضي' => 'Silver', 'لافندر' => 'Lavender', 'بيبي بلو' => 'Baby blue', 'جراي' => 'Grey',
        'بيبي روز' => 'Baby pink', 'زهري' => 'Rose pink', 'جنزاري' => 'Verdigris',
    ];

    public const GOVERNORATES = [
        'القاهرة' => 'Cairo', 'الجيزة' => 'Giza', 'الإسكندرية' => 'Alexandria', 'القليوبية' => 'Qalyubia', 'البحيرة' => 'Beheira',
        'الشرقية' => 'Sharqia', 'الدقهلية' => 'Dakahlia', 'الغربية' => 'Gharbia', 'المنوفية' => 'Monufia', 'كفر الشيخ' => 'Kafr El Sheikh',
        'دمياط' => 'Damietta', 'بورسعيد' => 'Port Said', 'الإسماعيلية' => 'Ismailia', 'السويس' => 'Suez', 'الفيوم' => 'Faiyum',
        'بني سويف' => 'Beni Suef', 'المنيا' => 'Minya', 'أسيوط' => 'Asyut', 'سوهاج' => 'Sohag', 'قنا' => 'Qena', 'الأقصر' => 'Luxor',
        'أسوان' => 'Aswan', 'البحر الأحمر' => 'Red Sea', 'الوادي الجديد' => 'New Valley', 'مطروح' => 'Matrouh',
        'شمال سيناء' => 'North Sinai', 'جنوب سيناء' => 'South Sinai',
    ];
}
