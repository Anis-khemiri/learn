<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['slug' => 'msa', 'icon' => 'book-open', 'sort_order' => 1, 'names' => ['ar' => 'الْفُصْحَى (الْعَرَبِيَّةُ الْمُعَاصِرَةُ)', 'en' => 'Modern Standard Arabic', 'fr' => 'Arabe standard moderne']],
            ['slug' => 'conversation', 'icon' => 'message-circle', 'sort_order' => 2, 'names' => ['ar' => 'الْمُحَادَثَةُ', 'en' => 'Conversation', 'fr' => 'Conversation']],
            ['slug' => 'grammar', 'icon' => 'layers', 'sort_order' => 3, 'names' => ['ar' => 'النَّحْوُ وَالصَّرْفُ', 'en' => 'Grammar', 'fr' => 'Grammaire']],
            ['slug' => 'vocabulary', 'icon' => 'list', 'sort_order' => 4, 'names' => ['ar' => 'الْمُفْرَدَاتُ', 'en' => 'Vocabulary', 'fr' => 'Vocabulaire']],
            ['slug' => 'pronunciation', 'icon' => 'mic', 'sort_order' => 5, 'names' => ['ar' => 'النُّطْقُ', 'en' => 'Pronunciation', 'fr' => 'Prononciation']],
            ['slug' => 'listening', 'icon' => 'headphones', 'sort_order' => 6, 'names' => ['ar' => 'الِاسْتِمَاعُ', 'en' => 'Listening', 'fr' => 'Compréhension orale']],
            ['slug' => 'reading', 'icon' => 'book', 'sort_order' => 7, 'names' => ['ar' => 'الْقِرَاءَةُ', 'en' => 'Reading', 'fr' => 'Lecture']],
            ['slug' => 'writing', 'icon' => 'pen-tool', 'sort_order' => 8, 'names' => ['ar' => 'الْكِتَابَةُ', 'en' => 'Writing', 'fr' => 'Écriture']],
            ['slug' => 'travel', 'icon' => 'plane', 'sort_order' => 9, 'names' => ['ar' => 'الْعَرَبِيَّةُ لِلْمُسَافِرِينَ', 'en' => 'Arabic for Travelers', 'fr' => 'Arabe pour voyageurs']],
            ['slug' => 'business', 'icon' => 'briefcase', 'sort_order' => 10, 'names' => ['ar' => 'الْعَرَبِيَّةُ لِلْأَعْمَالِ', 'en' => 'Arabic for Business', 'fr' => 'Arabe des affaires']],
            ['slug' => 'culture', 'icon' => 'globe', 'sort_order' => 11, 'names' => ['ar' => 'الثَّقَافَةُ وَالتَّوَاصُلُ', 'en' => 'Culture & Communication', 'fr' => 'Culture et communication']],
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