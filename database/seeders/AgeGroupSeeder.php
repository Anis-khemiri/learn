<?php

namespace Database\Seeders;

use App\Models\AgeGroup;
use Illuminate\Database\Seeder;

class AgeGroupSeeder extends Seeder
{
    public function run(): void
    {
        $groups = [
            [
                'code' => 'little-explorers',
                'name_ar' => 'الْمُسْتَكْشِفُونَ الصِّغَار',
                'name_en' => 'Little Explorers',
                'name_fr' => 'Petits Explorateurs',
                'min_age' => 3,
                'max_age' => 5,
                'video_min_seconds' => 120,
                'video_max_seconds' => 300,
                'ui_profile' => ['rounded' => true, 'large_targets' => true, 'audio_first' => true],
                'sort_order' => 1,
            ],
            [
                'code' => 'young-learners',
                'name_ar' => 'الْمُتَعَلِّمُونَ الصِّغَار',
                'name_en' => 'Young Learners',
                'name_fr' => 'Jeunes Apprenants',
                'min_age' => 6,
                'max_age' => 8,
                'video_min_seconds' => 240,
                'video_max_seconds' => 480,
                'ui_profile' => ['quizzes' => true, 'stories' => true],
                'sort_order' => 2,
            ],
            [
                'code' => 'growing-minds',
                'name_ar' => 'الْعُقُولُ النَّامِيَة',
                'name_en' => 'Growing Minds',
                'name_fr' => 'Esprits Grandissants',
                'min_age' => 9,
                'max_age' => 12,
                'video_min_seconds' => 300,
                'video_max_seconds' => 720,
                'ui_profile' => ['quizzes' => true, 'projects' => true],
                'sort_order' => 3,
            ],
        ];

        foreach ($groups as $group) {
            AgeGroup::updateOrCreate(['code' => $group['code']], $group);
        }
    }
}
