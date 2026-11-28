<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Post;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class MarketingSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedFaqs();
        $this->seedTestimonials();
        $this->seedPosts();
    }

    private function seedFaqs(): void
    {
        $faqs = [
            [
                'category' => 'language',
                'sort_order' => 1,
                'translations' => [
                    'ar' => ['question' => 'هَلِ الدُّرُوسُ بِاللُّغَةِ الْعَرَبِيَّةِ؟', 'answer' => 'نَعَمْ، اللُّغَةُ الْعَرَبِيَّةُ الْفُصْحَى الْمَشْكُولَةُ هِيَ لُغَةُ التَّعْلِيمِ الْأَسَاسِيَّةُ. الْإِنْجِلِيزِيَّةُ وَالْفَرَنْسِيَّةُ لِلْوَاجِهَةِ وَالتَّرْجَمَةِ فَقَطْ.'],
                    'en' => ['question' => 'Are the lessons in Arabic?', 'answer' => 'Yes. Fully-vocalized Classical Arabic is the teaching language. English and French are interface languages and optional subtitles only — never a replacement for the Arabic narration.'],
                    'fr' => ['question' => 'Les leçons sont-elles en arabe ?', 'answer' => 'Oui. L’arabe classique entièrement vocalisé est la langue d’enseignement. Le français et l’anglais ne servent que d’interface et de sous-titres facultatifs.'],
                ],
            ],
            [
                'category' => 'courses',
                'sort_order' => 2,
                'translations' => [
                    'ar' => ['question' => 'لِأَيِّ عُمْرٍ تَنْفَعُ الدُّرُوسُ؟', 'answer' => 'الدُّرُوسُ مُصَمَّمَةٌ لِلْأَطْفَالِ مِنْ ثَلَاثِ إِلَى اثْنَتَيْ عَشْرَةَ سَنَةً، وَكُلُّ كُورْسٍ مُوَجَّهٌ لِفِئَةٍ عُمْرِيَّةٍ مُحَدَّدَةٍ.'],
                    'en' => ['question' => 'What ages are the lessons for?', 'answer' => 'The platform is designed for children aged 3 to 12. Each course targets a specific age group, and the child space adapts to it.'],
                    'fr' => ['question' => 'Pour quels âges ?', 'answer' => 'La plateforme est conçue pour les enfants de 3 à 12 ans. Chaque cours cible un groupe d’âge précis.'],
                ],
            ],
            [
                'category' => 'privacy',
                'sort_order' => 3,
                'translations' => [
                    'ar' => ['question' => 'هَلْ لِلطِّفْلِ حِسَابٌ خَاصٌّ؟', 'answer' => 'لَا. يَدْخُلُ الطِّفْلُ مِنْ خِلَالِ حِسَابِ وَالِدِهِ فَقَطْ، وَلَا يُوجَدُ بَرِيدٌ إِلِكْتُرُونِيٌّ وَلَا كَلِمَةُ مُرُورٍ لِلطِّفْلِ، وَلَا مُحَادَثَاتٌ وَلَا إِعْلَانَاتٌ.'],
                    'en' => ['question' => 'Does my child get their own account?', 'answer' => 'No. Children never have an email, password, or public profile. They enter through the parent account, and there is no chat and no advertising.'],
                    'fr' => ['question' => 'Mon enfant a-t-il son propre compte ?', 'answer' => 'Non. Les enfants n’ont jamais d’e-mail, de mot de passe ni de profil public. Ils accèdent via le compte parent, sans chat ni publicité.'],
                ],
            ],
            [
                'category' => 'payments',
                'sort_order' => 4,
                'translations' => [
                    'ar' => ['question' => 'كَيْفَ أَدْفَعُ؟', 'answer' => 'حَالِيًّا يَتِمُّ التَّحْوِيلُ الْبَنْكِيُّ أَوْ عَبْرَ وَيْز، وَيُرَاجِعُ فَرِيقُنَا الْحَوَالَةَ يَدَوِيًّا ثُمَّ يُفْعَلُ الْوُصُولُ. لَا نُفَعِّلُ أَيَّ وَصُولٍ قَبْلَ التَّحَقُّقِ مِنَ الدَّفْعِ.'],
                    'en' => ['question' => 'How do I pay?', 'answer' => 'For now we accept bank transfer or Wise. Our team verifies the transfer manually, and access is granted only after verification. We never fake a successful payment.'],
                    'fr' => ['question' => 'Comment payer ?', 'answer' => 'Pour l’instant, virement bancaire ou Wise. Notre équipe vérifie le virement manuellement et l’accès n’est accordé qu’après vérification.'],
                ],
            ],
            [
                'category' => 'payments',
                'sort_order' => 5,
                'translations' => [
                    'ar' => ['question' => 'هَلْ يُمْكِنُنِي طَلَبُ اسْتِرْدَادٍ؟', 'answer' => 'نَعَمْ، خِلَالَ مُدَّةِ الضَّمَانِ الْمُحَدَّدَةِ فِي سِيَاسَةِ الِاسْتِرْدَادِ، وَلَمْ يَتَجَاوَزِ الطِّفْلُ نِسْبَةَ الْمُشَاهَدَةِ الْمَسْمُوحِ بِهَا.'],
                    'en' => ['question' => 'Can I request a refund?', 'answer' => 'Yes, within the guarantee window described in our refund policy, provided the child has not exceeded the allowed watch threshold.'],
                    'fr' => ['question' => 'Puis-je demander un remboursement ?', 'answer' => 'Oui, dans la fenêtre de garantie décrite dans notre politique de remboursement.'],
                ],
            ],
            [
                'category' => 'content',
                'sort_order' => 6,
                'translations' => [
                    'ar' => ['question' => 'كَيْفَ تَتَأَكَّدُونَ مِنْ صِحَّةِ الْمُحْتَوَى؟', 'answer' => 'كُلُّ دَرْسٍ يَمُرُّ بِثَلَاثِ مَرَاحِلِ مُرَاجَعَةٍ: لُغَوِيَّةٍ، وَشَرْعِيَّةٍ، وَتَرْبَوِيَّةٍ. وَلَا يُنْشَرُ أَيُّ دَرْسٍ قَبْلَ اكْتِمَالِهَا.'],
                    'en' => ['question' => 'How is the religious content checked?', 'answer' => 'Every lesson passes three independent reviews: linguistic, Islamic, and educational. Nothing is published until all three approve it.'],
                    'fr' => ['question' => 'Comment le contenu religieux est-il vérifié ?', 'answer' => 'Chaque leçon passe trois revues : linguistique, islamique et pédagogique. Rien n’est publié avant les trois approbations.'],
                ],
            ],
            [
                'category' => 'courses',
                'sort_order' => 7,
                'translations' => [
                    'ar' => ['question' => 'هَلْ تَحْصُلُ الطِّفْلَةُ عَلَى شَهَادَةٍ؟', 'answer' => 'نَعَمْ، بَعْدَ إِتْمَامِ الْكُورْسِ بِنِسْبَةٍ لَا تَقِلُّ عَنِ الْحَدِّ الْمُعْتَمَدِ، تُصْدَرُ شَهَادَةٌ إِلِكْتُرُونِيَّةٌ قَابِلَةٌ لِلتَّحَقُّقِ.'],
                    'en' => ['question' => 'Does my child receive a certificate?', 'answer' => 'Yes. Once the course completion threshold is met, a verifiable digital certificate is issued automatically.'],
                    'fr' => ['question' => 'Mon enfant reçoit-il un certificat ?', 'answer' => 'Oui. Une fois le seuil d’achèvement atteint, un certificat numérique vérifiable est délivré automatiquement.'],
                ],
            ],
            [
                'category' => 'general',
                'sort_order' => 8,
                'translations' => [
                    'ar' => ['question' => 'عَلَى أَيِّ أَجْهِزَةٍ يَعْمَلُ الْمَوْقِعُ؟', 'answer' => 'يَعْمَلُ عَلَى الْحَاسُوبِ وَالْجَوَّالِ وَاللَّوْحِيِّ، وَالْوَاجِهَةُ مُتَوَافِقَةٌ مَعَ اللُّغَةِ الْعَرَبِيَّةِ مِنَ الْيَمِينِ إِلَى الْيَسَارِ.'],
                    'en' => ['question' => 'Which devices are supported?', 'answer' => 'Desktop, tablet and mobile. The interface is fully right-to-left compatible for Arabic.'],
                    'fr' => ['question' => 'Quels appareils sont pris en charge ?', 'answer' => 'Ordinateur, tablette et mobile. L’interface est compatible de droite à gauche pour l’arabe.'],
                ],
            ],
        ];

        foreach ($faqs as $row) {
            $faq = Faq::updateOrCreate(
                ['category' => $row['category'], 'sort_order' => $row['sort_order']],
                ['is_active' => true],
            );

            foreach ($row['translations'] as $locale => $values) {
                $faq->translations()->updateOrCreate(['locale' => $locale], $values);
            }
        }
    }

    /**
     * Placeholders only. They are intentionally inactive: we never display a
     * testimonial that a real parent has not consented to publish.
     */
    private function seedTestimonials(): void
    {
        Testimonial::updateOrCreate(
            ['parent_name' => 'Sample — replace with a consented testimonial'],
            [
                'country' => '—',
                'quote_en' => 'This is a placeholder testimonial used for layout only.',
                'quote_ar' => 'هَذِهِ شَهَادَةٌ تَجْرِيبِيَّةٌ لِلتَّصْمِيمِ فَقَطْ.',
                'rating' => 5,
                'is_featured' => false,
                'is_active' => false,
                'sort_order' => 1,
            ],
        );
    }

    private function seedPosts(): void
    {
        $post = Post::updateOrCreate(
            ['slug' => 'welcome-to-little-muslim-academy'],
            [
                'status' => 'draft',
                'published_at' => null,
            ],
        );

        $post->translations()->updateOrCreate(['locale' => 'en'], [
            'title' => 'Welcome to Little Muslim Academy',
            'excerpt' => 'A first look at our Arabic-first approach to Islamic education for children.',
            'body' => 'We are building a calm, ad-free space where children learn their religion in fully-vocalized Arabic. This post is a draft and will be reviewed before publication.',
        ]);

        $post->translations()->updateOrCreate(['locale' => 'ar'], [
            'title' => 'أَهْلًا بِكُمْ فِي أَكَادِيمِيَّةِ الْمُسْلِمِ الصَّغِيرِ',
            'excerpt' => 'نَظْرَةٌ أُولَى عَلَى مَنْهَجِنَا الْعَرَبِيِّ فِي تَعْلِيمِ الْأَطْفَالِ.',
            'body' => 'نَبْنِي مَكَانًا هَادِئًا بِدُونِ إِعْلَانَاتٍ يَتَعَلَّمُ فِيهِ الْأَطْفَالُ دِينَهُمْ بِاللُّغَةِ الْعَرَبِيَّةِ الْمَشْكُولَةِ. هَذِهِ الْمُسَوَّدَةُ سَتُرَاجَعُ قَبْلَ النَّشْرِ.',
        ]);

        $post->translations()->updateOrCreate(['locale' => 'fr'], [
            'title' => 'Bienvenue à la Little Muslim Academy',
            'excerpt' => 'Un premier aperçu de notre approche arabe de l’éducation islamique pour enfants.',
            'body' => 'Nous construisons un espace calme, sans publicité, où les enfants apprennent leur religion en arabe entièrement vocalisé. Ce texte est un brouillon.',
        ]);
    }
}
