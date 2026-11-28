<?php

namespace Database\Seeders;

use App\Models\Badge;
use Illuminate\Database\Seeder;

class BadgeSeeder extends Seeder
{
    public function run(): void
    {
        $badges = [
            ['code' => 'first_lesson', 'name_ar' => 'أَوَّلُ خُطْوَةٍ', 'name_en' => 'First Step', 'description_ar' => 'أَكْمَلْتَ دَرْسَكَ الْأَوَّلَ.', 'icon' => 'footprints', 'criteria' => ['lessons_completed' => 1]],
            ['code' => 'first_quiz', 'name_ar' => 'نَجْمٌ صَغِيرٌ', 'name_en' => 'Little Star', 'description_ar' => 'نَجَحْتَ فِي أَوَّلِ اِخْتِبَارٍ لَكَ.', 'icon' => 'star', 'criteria' => ['quizzes_passed' => 1]],
            ['code' => 'five_lessons', 'name_ar' => 'مُجْتَهِدٌ', 'name_en' => 'Diligent Learner', 'description_ar' => 'أَكْمَلْتَ خَمْسَةَ دُرُوسٍ.', 'icon' => 'flame', 'criteria' => ['lessons_completed' => 5]],
            ['code' => 'course_finished', 'name_ar' => 'بَطَلُ الْكُورْسِ', 'name_en' => 'Course Champion', 'description_ar' => 'أَكْمَلْتَ كُورْسًا كَامِلًا.', 'icon' => 'trophy', 'criteria' => ['courses_completed' => 1]],
            ['code' => 'week_streak', 'name_ar' => 'مُوَاظِبٌ', 'name_en' => 'Steady Learner', 'description_ar' => 'تَعَلَّمْتَ سَبْعَةَ أَيَّامٍ مُتَتَابِعَةٍ.', 'icon' => 'calendar', 'criteria' => ['streak_days' => 7]],
        ];

        foreach ($badges as $badge) {
            Badge::updateOrCreate(['code' => $badge['code']], $badge + ['is_active' => true]);
        }
    }
}
