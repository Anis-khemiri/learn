<?php

namespace Database\Seeders;

use App\Models\AgeGroup;
use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Section;
use App\Support\Arabic;
use Illuminate\Database\Seeder;

/**
 * Seeds the 30-lesson / 6-module MVP course as DRAFT content only.
 *
 * Nothing here is published. The scripts are deliberately marked as first
 * drafts: they must pass linguistic, Islamic and educational review before the
 * PublishGuard will allow the course to go live.
 */
class CourseSeeder extends Seeder
{
    /** @var array<int, array{title_ar: string, title_en: string, lessons: array<int, array{ar: string, en: string}>}> */
    private array $modules = [
        [
            'title_ar' => 'مَنْ هُوَ اللَّهُ؟',
            'title_en' => 'Who is Allah?',
            'lessons' => [
                ['ar' => 'مَا مَعْنَى كَلِمَةِ «اللَّهُ»؟', 'en' => 'What does the word “Allah” mean?'],
                ['ar' => 'اللَّهُ خَالِقُ كُلِّ شَيْءٍ', 'en' => 'Allah created everything'],
                ['ar' => 'اللَّهُ وَاحِدٌ لَا شَرِيكَ لَهُ', 'en' => 'Allah is One with no partner'],
                ['ar' => 'أَسْمَاءُ اللَّهِ الْحُسْنَى', 'en' => 'The beautiful names of Allah'],
                ['ar' => 'الرَّحْمَنُ الرَّحِيمُ', 'en' => 'The Most Merciful, the Most Compassionate'],
            ],
        ],
        [
            'title_ar' => 'أَرْكَانُ الْإِسْلَامِ',
            'title_en' => 'The pillars of Islam',
            'lessons' => [
                ['ar' => 'الشَّهَادَتَانِ', 'en' => 'The two testimonies'],
                ['ar' => 'الصَّلَاةُ', 'en' => 'Prayer'],
                ['ar' => 'الزَّكَاةُ', 'en' => 'Charity'],
                ['ar' => 'الصِّيَامُ', 'en' => 'Fasting'],
                ['ar' => 'الْحَجُّ', 'en' => 'Pilgrimage'],
            ],
        ],
        [
            'title_ar' => 'الْوُضُوءُ وَالصَّلَاةُ',
            'title_en' => 'Wudu and prayer',
            'lessons' => [
                ['ar' => 'كَيْفَ أَتَوَضَّأُ؟', 'en' => 'How do I make wudu?'],
                ['ar' => 'أَوْقَاتُ الصَّلَاةِ الْخَمْس', 'en' => 'The five prayer times'],
                ['ar' => 'أَقُولُ «اللَّهُ أَكْبَرُ»', 'en' => 'I say “Allahu Akbar”'],
                ['ar' => 'أَرْكَانُ الصَّلَاةِ', 'en' => 'The pillars of the prayer'],
                ['ar' => 'أَدْعُو رَبِّي بَعْدَ الصَّلَاةِ', 'en' => 'I make dua after prayer'],
            ],
        ],
        [
            'title_ar' => 'الْقُرْآنُ الْكَرِيمُ',
            'title_en' => 'The Noble Quran',
            'lessons' => [
                ['ar' => 'مَا هُوَ الْقُرْآنُ الْكَرِيمُ؟', 'en' => 'What is the Noble Quran?'],
                ['ar' => 'سُورَةُ الْفَاتِحَةِ', 'en' => 'Surah al-Fatihah'],
                ['ar' => 'سُورَةُ الْإِخْلَاصِ', 'en' => 'Surah al-Ikhlas'],
                ['ar' => 'أُحِبُّ الْقُرْآنَ وَأَتْلُوهُ', 'en' => 'I love the Quran and recite it'],
                ['ar' => 'آدَابُ تِلَاوَةِ الْقُرْآنِ', 'en' => 'Manners of reciting the Quran'],
            ],
        ],
        [
            'title_ar' => 'أَخْلَاقُ الْمُسْلِمِ',
            'title_en' => 'Manners of a Muslim',
            'lessons' => [
                ['ar' => 'الصِّدْقُ', 'en' => 'Truthfulness'],
                ['ar' => 'الْأَمَانَةُ', 'en' => 'Trustworthiness'],
                ['ar' => 'بِرُّ الْوَالِدَيْنِ', 'en' => 'Kindness to parents'],
                ['ar' => 'حُسْنُ الْكَلَامِ', 'en' => 'Speaking kindly'],
                ['ar' => 'مُسَاعَدَةُ الْآخَرِينَ', 'en' => 'Helping others'],
            ],
        ],
        [
            'title_ar' => 'أَنْبِيَاءُ اللَّهِ',
            'title_en' => 'The prophets of Allah',
            'lessons' => [
                ['ar' => 'نُوحٌ عَلَيْهِ السَّلَامُ', 'en' => 'Nuh (peace be upon him)'],
                ['ar' => 'إِبْرَاهِيمُ عَلَيْهِ السَّلَامُ', 'en' => 'Ibrahim (peace be upon him)'],
                ['ar' => 'مُوسَى عَلَيْهِ السَّلَامُ', 'en' => 'Musa (peace be upon him)'],
                ['ar' => 'عِيسَى عَلَيْهِ السَّلَامُ', 'en' => 'Isa (peace be upon him)'],
                ['ar' => 'مُحَمَّدٌ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ', 'en' => 'Muhammad (peace and blessings be upon him)'],
            ],
        ],
    ];

    public function run(): void
    {
        $ageGroup = AgeGroup::where('code', 'young-learners')->first();
        $category = Category::where('slug', 'aqeedah')->first();

        $course = Course::updateOrCreate(
            ['slug' => 'my-first-islam'],
            [
                'category_id' => $category?->id,
                'age_group_id' => $ageGroup?->id,
                'status' => 'draft',
                'is_featured' => true,
                'certificate_enabled' => true,
                'completion_threshold' => 90,
                'estimated_minutes' => 30 * 6,
                'sort_order' => 1,
                'published_at' => null,
            ],
        );

        $course->translations()->updateOrCreate(['locale' => 'ar'], [
            'title' => 'الْإِسْلَامُ الْأَوَّلُ: خُطْوَتِي الْأُولَى',
            'subtitle' => 'دَرْدَشَةٌ مُمْتِعَةٌ لِلْأَطْفَالِ',
            'short_description' => 'رِحْلَةٌ مُبَسَّطَةٌ وَمُمْتِعَةٌ لِتَعْلِيمِ الطِّفْلِ أُصُولَ الْإِسْلَامِ بِلُغَةٍ عَرَبِيَّةٍ فُصْحَى مَشْكُولَةٍ.',
            'description' => 'كُورْسٌ تَمْهِيدِيٌّ يَتَكَوَّنُ مِنْ سِتَّةِ وَحَدَاتٍ وَثَلَاثِينَ دَرْسًا، يُقَدِّمُ لِلطِّفْلِ أَسَاسِيَّاتِ الْعَقِيدَةِ وَالْعِبَادَةِ وَالْأَخْلَاقِ بِأُسْلُوبٍ قِصَصِيٍّ مُحَبَّبٍ، مَعَ أَنْشِطَةٍ وَاخْتِبَارَاتٍ تَفَاعُلِيَّةٍ.',
            'objectives' => [
                'أَنْ يَتَعَرَّفَ الطِّفْلُ عَلَى رَبِّهِ بِأَسْمَائِهِ وَصِفَاتِهِ.',
                'أَنْ يَتَعَلَّمَ أَرْكَانَ الْإِسْلَامِ وَالْوُضُوءَ وَالصَّلَاةَ.',
                'أَنْ يَتَحَلَّى بِالْأَخْلَاقِ الْإِسْلَامِيَّةِ فِي حَيَاتِهِ الْيَوْمِيَّةِ.',
            ],
            'meta_title' => 'الْإِسْلَامُ الْأَوَّلُ لِلْأَطْفَال',
            'meta_description' => 'كُورْسٌ عَرَبِيٌّ مَشْكُولٌ لِتَعْلِيمِ الْأَطْفَالِ أُصُولَ الْإِسْلَامِ.',
            'title_search' => Arabic::normalize('الْإِسْلَامُ الْأَوَّلُ: خُطْوَتِي الْأُولَى'),
        ]);

        $course->translations()->updateOrCreate(['locale' => 'en'], [
            'title' => 'My First Islam',
            'subtitle' => 'A joyful first step for little Muslims',
            'short_description' => 'A gentle, fully-vocalized Arabic journey through the foundations of Islam, made for children.',
            'description' => 'A six-module, thirty-lesson introductory course that teaches the basics of belief, worship and manners through stories, songs and interactive activities. The educational language is Arabic; English and French are interface languages only.',
            'objectives' => [
                'Know Allah through His beautiful names.',
                'Learn the pillars of Islam, wudu and prayer.',
                'Practise good Islamic manners every day.',
            ],
            'meta_title' => 'My First Islam — Little Muslim Academy',
            'meta_description' => 'A fully-vocalized Arabic Islamic course for children aged 6–8.',
            'title_search' => Arabic::normalize('My First Islam'),
        ]);

        $course->translations()->updateOrCreate(['locale' => 'fr'], [
            'title' => 'Mon premier Islam',
            'subtitle' => 'Un premier pas joyeux pour les petits musulmans',
            'short_description' => 'Un parcours doux et entièrement vocalisé en arabe à travers les fondements de l’islam, conçu pour les enfants.',
            'description' => 'Un cours d’introduction de six modules et trente leçons qui enseigne les bases de la croyance, de l’adoration et des bonnes manières. La langue pédagogique est l’arabe ; le français est une langue d’interface.',
            'objectives' => [
                'Découvrir Allah à travers Ses plus beaux noms.',
                'Apprendre les piliers de l’islam, les ablutions et la prière.',
                'Pratiquer les bonnes manières islamiques au quotidien.',
            ],
        ]);

        $lessonNumber = 0;

        foreach ($this->modules as $moduleIndex => $module) {
            $section = Section::updateOrCreate(
                ['course_id' => $course->id, 'sort_order' => $moduleIndex + 1],
                ['status' => 'draft'],
            );

            $section->translations()->updateOrCreate(['locale' => 'ar'], ['title' => $module['title_ar']]);
            $section->translations()->updateOrCreate(['locale' => 'en'], ['title' => $module['title_en']]);
            $section->translations()->updateOrCreate(['locale' => 'fr'], ['title' => $module['title_en']]);

            foreach ($module['lessons'] as $lessonIndex => $lessonRow) {
                $lessonNumber++;

                $lesson = Lesson::updateOrCreate(
                    [
                        'course_id' => $course->id,
                        'section_id' => $section->id,
                        'sort_order' => $lessonIndex + 1,
                    ],
                    [
                        'duration_seconds' => 300,
                        'is_preview' => $lessonNumber === 1,
                        'status' => 'draft',
                        'published_at' => null,
                    ],
                );

                $script = $this->scriptFor($lessonRow['ar']);

                $lesson->translations()->updateOrCreate(['locale' => 'ar'], [
                    'title' => $lessonRow['ar'],
                    'description' => 'دَرْسٌ تَمْهِيدِيٌّ يُقَدِّمُ مَفْهُومَ «'.$lessonRow['ar'].'» بِأُسْلُوبٍ قِصَصِيٍّ بَسِيطٍ.',
                    'script_ar' => $script,
                    'narration_ar' => $script,
                    'objectives' => [
                        'أَنْ يَفْهَمَ الطِّفْلُ مَعْنَى: '.$lessonRow['ar'],
                        'أَنْ يُرَدِّدَ الطِّفْلُ الْعِبَارَةَ بِنُطْقٍ سَلِيمٍ.',
                        'أَنْ يُطَبِّقَ الطِّفْلُ مَا تَعَلَّمَهُ فِي حَيَاتِهِ.',
                    ],
                    'activity_instructions' => 'اِطْلُبْ مِنَ الطِّفْلِ أَنْ يَرْسُمَ مَا تَعَلَّمَهُ، ثُمَّ يَشْرَحَهُ بِكَلِمَاتِهِ.',
                    'title_search' => Arabic::normalize($lessonRow['ar']),
                ]);

                $lesson->translations()->updateOrCreate(['locale' => 'en'], [
                    'title' => $lessonRow['en'],
                    'description' => 'A first-draft lesson introducing “'.$lessonRow['en'].'” in a simple story format.',
                    'objectives' => [
                        'Understand the meaning of: '.$lessonRow['en'],
                        'Repeat the key phrase with correct pronunciation.',
                        'Practise what was learnt in daily life.',
                    ],
                    'activity_instructions' => 'Ask the child to draw what they learnt, then explain it in their own words.',
                    'title_search' => Arabic::normalize($lessonRow['en']),
                ]);

                $lesson->translations()->updateOrCreate(['locale' => 'fr'], [
                    'title' => $lessonRow['en'],
                    'description' => 'Une première ébauche de leçon présentant « '.$lessonRow['en'].' » sous forme d’histoire simple.',
                ]);
            }
        }

        $this->command?->info("Seeded course “My First Islam” with {$lessonNumber} draft lessons.");
    }

    /**
     * A fully-vocalized first-draft script. Real production scripts are written
     * by the content team and reviewed before publication.
     */
    private function scriptFor(string $title): string
    {
        return implode(' ', [
            'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ.',
            'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى نَبِيِّنَا مُحَمَّدٍ.',
            'مَرْحَبًا بِكَ يَا صَغِيرِي الْعَزِيزَ فِي دَرْسِ الْيَوْمِ.',
            'سَنَتَعَلَّمُ الْيَوْمَ: '.$title.'.',
            'هَيَّا بِنَا نَتَعَلَّمُ مَعًا بِفَرَحٍ وَنَشَاطٍ.',
            'أُحِبُّ أَنْ أَتَعَلَّمَ دِينِي، وَأُطِيعُ رَبِّي، وَأُحْسِنُ إِلَى وَالِدَيَّ.',
            'اللَّهُمَّ عَلِّمْنَا مَا يَنْفَعُنَا، وَانْفَعْنَا بِمَا عَلَّمْتَنَا، وَزِدْنَا عِلْمًا.',
        ]);
    }
}
