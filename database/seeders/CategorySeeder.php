<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'slug' => 'aqeedah',
                'icon' => 'star',
                'sort_order' => 1,
                'names' => [
                    'ar' => 'الْعَقِيدَة',
                    'en' => 'Aqeedah (Belief)',
                    'fr' => 'Croyance',
                ],
            ],
            [
                'slug' => 'worship',
                'icon' => 'mosque',
                'sort_order' => 2,
                'names' => [
                    'ar' => 'الْعِبَادَات',
                    'en' => 'Worship',
                    'fr' => 'Adoration',
                ],
            ],
            [
                'slug' => 'quran',
                'icon' => 'book',
                'sort_order' => 3,
                'names' => [
                    'ar' => 'الْقُرْآنُ الْكَرِيم',
                    'en' => 'The Noble Quran',
                    'fr' => 'Le Saint Coran',
                ],
            ],
            [
                'slug' => 'manners',
                'icon' => 'heart',
                'sort_order' => 4,
                'names' => [
                    'ar' => 'الْأَخْلَاقُ الْإِسْلَامِيَّة',
                    'en' => 'Islamic Manners',
                    'fr' => 'Bonnes manières islamiques',
                ],
            ],
            [
                'slug' => 'prophets',
                'icon' => 'moon',
                'sort_order' => 5,
                'names' => [
                    'ar' => 'قِصَصُ الْأَنْبِيَاء',
                    'en' => 'Stories of the Prophets',
                    'fr' => 'Histoires des Prophètes',
                ],
            ],
        ];

        foreach ($categories as $row) {
            $category = Category::updateOrCreate(
                ['slug' => $row['slug']],
                ['icon' => $row['icon'], 'sort_order' => $row['sort_order'], 'is_active' => true],
            );

            foreach ($row['names'] as $locale => $name) {
                $category->translations()->updateOrCreate(['locale' => $locale], ['name' => $name]);
            }
        }
    }
}
