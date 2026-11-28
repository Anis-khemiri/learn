<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $course = Course::where('slug', 'my-first-arabic')->first();

        $products = [
            [
                'slug' => 'my-first-arabic-single',
                'type' => 'course',
                'course_id' => $course?->id,
                'price' => 19,
                'compare_at_price' => 29,
                'is_active' => true,
                'sort_order' => 1,
                'names' => [
                    'ar' => ['name' => 'كُورْسُ الْإِسْلَامِ الْأَوَّلِ', 'description' => 'وُصُولٌ كَامِلٌ لِكُورْسِ «الْإِسْلَامُ الْأَوَّلُ» لِطِفْلٍ وَاحِدٍ.', 'features' => ['ثَلَاثُونَ دَرْسًا مَشْكُولَةً', 'اِخْتِبَارَاتٌ تَفَاعُلِيَّةٌ', 'شَهَادَةُ إِتْمَامٍ', 'وُصُولٌ لِمُدَّةِ سَنَةٍ']],
                    'en' => ['name' => 'My First Arabic — Single Course', 'description' => 'Full access to “My First Arabic” for one child.', 'features' => ['30 fully-vocalized lessons', 'Interactive quizzes', 'Completion certificate', '12 months of access']],
                    'fr' => ['name' => 'Mon premier arabe — Cours unique', 'description' => 'Accès complet à « Mon premier arabe » pour un enfant.', 'features' => ['30 leçons vocalisées', 'Quiz interactifs', 'Certificat de réussite', '12 mois d’accès']],
                ],
            ],
            [
                'slug' => 'three-course-bundle',
                'type' => 'bundle',
                'course_id' => null,
                'price' => 39,
                'compare_at_price' => 57,
                'is_active' => false,
                'sort_order' => 2,
                'metadata' => ['note' => 'Activated once the catalogue contains at least three published courses.'],
                'names' => [
                    'ar' => ['name' => 'حُزْمَةُ ثَلَاثَةِ كُورْسَاتٍ', 'description' => 'اِخْتَرْ ثَلَاثَةَ كُورْسَاتٍ مِنَ الْمَكْتَبَةِ بِسِعْرٍ مُخَفَّضٍ.', 'features' => ['ثَلَاثَةُ كُورْسَاتٍ كَامِلَةٍ', 'شَهَادَةٌ لِكُلِّ كُورْسٍ', 'تَوْفِيرٌ ٣٠٪']],
                    'en' => ['name' => 'Three-Course Bundle', 'description' => 'Choose any three courses from the library at a reduced price.', 'features' => ['Three full courses', 'Certificate per course', 'Save 30%']],
                    'fr' => ['name' => 'Pack de trois cours', 'description' => 'Choisissez trois cours de la bibliothèque à prix réduit.', 'features' => ['Trois cours complets', 'Un certificat par cours', 'Économisez 30 %']],
                ],
            ],
            [
                'slug' => 'six-course-bundle',
                'type' => 'bundle',
                'course_id' => null,
                'price' => 79,
                'compare_at_price' => 114,
                'is_active' => false,
                'sort_order' => 3,
                'metadata' => ['note' => 'Activated once the catalogue contains at least six published courses.'],
                'names' => [
                    'ar' => ['name' => 'حُزْمَةُ سِتَّةِ كُورْسَاتٍ', 'description' => 'اِخْتَرْ سِتَّةَ كُورْسَاتٍ وَاحْصُلْ عَلَى مَسَارٍ تَعَلُّمِيٍّ كَامِلٍ.', 'features' => ['سِتَّةُ كُورْسَاتٍ كَامِلَةٍ', 'شَهَادَةٌ لِكُلِّ كُورْسٍ', 'تَوْفِيرٌ ٣٥٪']],
                    'en' => ['name' => 'Six-Course Bundle', 'description' => 'Choose six courses and build a complete learning path.', 'features' => ['Six full courses', 'Certificate per course', 'Save 35%']],
                    'fr' => ['name' => 'Pack de six cours', 'description' => 'Choisissez six cours et construisez un parcours complet.', 'features' => ['Six cours complets', 'Un certificat par cours', 'Économisez 35 %']],
                ],
            ],
            [
                'slug' => 'family-package',
                'type' => 'family',
                'course_id' => null,
                'price' => 99,
                'compare_at_price' => 152,
                'is_active' => false,
                'sort_order' => 4,
                'metadata' => ['note' => 'Requires family seat enforcement before it can be sold.'],
                'names' => [
                    'ar' => ['name' => 'بَاقَةُ الْعَائِلَةِ', 'description' => 'وُصُولٌ لِأَرْبَعَةِ أَطْفَالٍ مَعًا مَعَ لَوْحَةِ مُتَابَعَةٍ لِلْوَالِدَيْنِ.', 'features' => ['أَرْبَعَةُ مَقَاعِدَ لِلْأَطْفَالِ', 'تَقَارِيرُ الْوَالِدَيْنِ', 'دَعْمٌ أَوْلَوِيٌّ']],
                    'en' => ['name' => 'Family Package', 'description' => 'Access for up to four children with a parent dashboard.', 'features' => ['Four child seats', 'Parent reports', 'Priority support']],
                    'fr' => ['name' => 'Formule famille', 'description' => 'Accès pour quatre enfants avec un tableau de bord parental.', 'features' => ['Quatre places enfants', 'Rapports parents', 'Support prioritaire']],
                ],
            ],
        ];

        foreach ($products as $row) {
            $product = Product::updateOrCreate(
                ['slug' => $row['slug']],
                [
                    'type' => $row['type'],
                    'course_id' => $row['course_id'],
                    'price' => $row['price'],
                    'compare_at_price' => $row['compare_at_price'],
                    'currency' => 'USD',
                    'is_active' => $row['is_active'],
                    'sort_order' => $row['sort_order'],
                    'metadata' => $row['metadata'] ?? null,
                ],
            );

            foreach ($row['names'] as $locale => $values) {
                $product->translations()->updateOrCreate(['locale' => $locale], [
                    'name' => $values['name'],
                    'description' => $values['description'],
                    'features' => $values['features'],
                ]);
            }
        }
    }
}
