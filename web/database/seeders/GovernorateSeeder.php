<?php

namespace Database\Seeders;

use App\Models\Governorate;
use Illuminate\Database\Seeder;

/**
 * Egypt's 27 governorates. Fees for Cairo/Giza/Alexandria/Beheira come from the brand's
 * Excel; the rest are placeholders until the brand confirms its shipping price list.
 */
class GovernorateSeeder extends Seeder
{
    public function run(): void
    {
        $fees = [
            'القاهرة' => 70, 'الجيزة' => 65, 'الإسكندرية' => 80, 'القليوبية' => 70,
            'البحيرة' => 75, 'الشرقية' => 75, 'الدقهلية' => 75, 'الغربية' => 75,
            'المنوفية' => 75, 'كفر الشيخ' => 75, 'دمياط' => 75, 'بورسعيد' => 80,
            'الإسماعيلية' => 80, 'السويس' => 80, 'الفيوم' => 85, 'بني سويف' => 85,
            'المنيا' => 90, 'أسيوط' => 90, 'سوهاج' => 95, 'قنا' => 95,
            'الأقصر' => 100, 'أسوان' => 100, 'البحر الأحمر' => 110, 'الوادي الجديد' => 110,
            'مطروح' => 110, 'شمال سيناء' => 120, 'جنوب سيناء' => 120,
        ];

        $sort = 0;
        foreach ($fees as $name => $fee) {
            Governorate::updateOrCreate(['name' => $name], ['shipping_fee' => $fee, 'sort' => ++$sort]);
        }
    }
}
