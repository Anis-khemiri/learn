import { Head, Link } from '@inertiajs/react';
import { Award, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';

type EarnedBadge = {
    code: string | null;
    name: string | null;
    description: string | null;
    icon: string | null;
    awarded_at: string | null;
};

type PageProps = {
    badges: EarnedBadge[];
};

/** The academy badge catalogue; Arabic strings are kept exactly as seeded. */
const CATALOGUE = [
    { code: 'first_lesson', name_ar: 'أَوَّلُ خُطْوَةٍ', description_ar: 'أَكْمَلْتَ دَرْسَكَ الْأَوَّلَ.', emoji: '👣' },
    { code: 'first_quiz', name_ar: 'نَجْمٌ صَغِيرٌ', description_ar: 'نَجَحْتَ فِي أَوَّلِ اِخْتِبَارٍ لَكَ.', emoji: '⭐' },
    { code: 'five_lessons', name_ar: 'مُجْتَهِدٌ', description_ar: 'أَكْمَلْتَ خَمْسَةَ دُرُوسٍ.', emoji: '🔥' },
    { code: 'course_finished', name_ar: 'بَطَلُ الْكُورْسِ', description_ar: 'أَكْمَلْتَ كُورْسًا كَامِلًا.', emoji: '🏆' },
    { code: 'week_streak', name_ar: 'مُوَاظِبٌ', description_ar: 'تَعَلَّمْتَ سَبْعَةَ أَيَّامٍ مُتَتَابِعَةٍ.', emoji: '📅' },
] as const;

const emojiFor = (badge: EarnedBadge) => {
    const key = badge.icon ?? badge.code ?? '';
    if (key.includes('star')) return '⭐';
    if (key.includes('flame')) return '🔥';
    if (key.includes('trophy') || key.includes('course')) return '🏆';
    if (key.includes('calendar') || key.includes('streak')) return '📅';
    if (key.includes('footprints') || key.includes('lesson')) return '👣';
    return CATALOGUE.find((item) => item.code === badge.code)?.emoji ?? '🏅';
};

export default function ChildBadges({ badges }: PageProps) {
    const earnedByCode = new Map(badges.map((badge) => [badge.code, badge]));

    return (
        <>
            <Head title="شاراتي" />

            <div className="space-y-6">
                <header className="rounded-3xl border-2 border-gold-200 bg-gradient-to-l from-gold-50 to-white p-5 dark:border-gold-900 dark:from-gold-950/30 dark:to-card">
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold text-gold-900 dark:text-gold-100">
                        <Award className="size-7" aria-hidden="true" />
                        شاراتي
                    </h1>
                    <p className="arabic-text mt-2 text-sm text-muted-foreground">
                        كل شارة تذكير جميل بخطوة قطعتها في طريق العلم.
                    </p>
                    <p className="mt-2 text-sm font-bold text-teal-800 dark:text-teal-200">
                        حصلتَ على {badges.length} من {CATALOGUE.length} شارة
                    </p>
                </header>

                <section aria-labelledby="earned-heading">
                    <h2 id="earned-heading" className="mb-3 text-lg font-extrabold">الشارات التي حصلتَ عليها</h2>
                    {badges.length === 0 ? (
                        <p className="rounded-2xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
                            لم تحصل على شارة بعد — أكمل أول درس لتحصل على «أَوَّلُ خُطْوَةٍ».
                        </p>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {badges.map((badge, index) => (
                                <article
                                    key={`${badge.code ?? 'badge'}-${index}`}
                                    className="flex min-h-36 flex-col items-start gap-2 rounded-3xl border-2 border-gold-200 bg-white p-5 shadow-sm dark:border-gold-900 dark:bg-card"
                                >
                                    <span className="text-4xl" aria-hidden="true">{emojiFor(badge)}</span>
                                    <h3 className="arabic-text text-lg font-extrabold text-teal-900 dark:text-teal-100">
                                        {badge.name ?? CATALOGUE.find((item) => item.code === badge.code)?.name_ar ?? 'شارة'}
                                    </h3>
                                    {badge.description && (
                                        <p className="arabic-text text-sm leading-relaxed text-muted-foreground">{badge.description}</p>
                                    )}
                                    <p className="mt-auto text-xs font-bold text-gold-700 dark:text-gold-200">
                                        {badge.awarded_at ? `تاريخ الحصول: ${badge.awarded_at}` : 'حصلتَ عليها'}
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section aria-labelledby="locked-heading">
                    <h2 id="locked-heading" className="mb-3 text-lg font-extrabold">شارات بانتظارك</h2>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {CATALOGUE.filter((item) => !earnedByCode.has(item.code)).map((item) => (
                            <article
                                key={item.code}
                                className="flex min-h-36 flex-col items-start gap-2 rounded-3xl border border-dashed bg-card/60 p-5 opacity-80"
                            >
                                <div className="flex w-full items-start justify-between">
                                    <span className="text-4xl grayscale" aria-hidden="true">{item.emoji}</span>
                                    <LockKeyhole className="size-5 text-muted-foreground" aria-hidden="true" />
                                </div>
                                <h3 className="arabic-text text-lg font-extrabold text-muted-foreground">{item.name_ar}</h3>
                                <p className="arabic-text text-sm leading-relaxed text-muted-foreground">{item.description_ar}</p>
                            </article>
                        ))}
                    </div>
                    {CATALOGUE.every((item) => earnedByCode.has(item.code)) && (
                        <p className="arabic-text rounded-2xl border border-teal-200 bg-teal-50 p-5 text-center text-sm font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
                            ما شاء الله! حصلتَ على كل الشارات 🎉
                        </p>
                    )}
                </section>

                <div className="text-center">
                    <Button asChild variant="outline" size="lg" className="min-h-12 rounded-2xl">
                        <Link href="/learn">العودة إلى الرئيسية</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
