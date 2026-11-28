import { Head, Link } from '@inertiajs/react';
import { BookOpenCheck, GraduationCap, Languages, ScrollText, ShieldCheck, Sparkles } from 'lucide-react';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type PageProps = Record<string, unknown>;

type Copy = {
    introduction: string;
    reviewTitle: string;
    reviewBody: string;
    arabicTitle: string;
    arabicBody: string;
    paceTitle: string;
    paceBody: string;
};

export default function Method(_props: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');

    const copies: Record<string, Copy> = {
        en: {
            introduction:
                'We teach Islamic knowledge the way it has always been taught best: through the Quranic language, with repetition, gentleness and a review process parents can trust.',
            reviewTitle: 'Three reviews before a lesson goes live',
            reviewBody:
                'A language editor checks the tashkeel, a scholar checks the meaning, and a teacher checks that the pace suits the age group. Nothing reaches a child without all three signatures.',
            arabicTitle: 'Arabic is the lesson, not a decoration',
            arabicBody:
                'Narration, on-screen text, stories and quizzes all use fully-vocalized Classical Arabic. Translations are support material for the parent, never a replacement for the lesson.',
            paceTitle: 'Short lessons, real practice',
            paceBody:
                'Each age group has its own lesson length and interface. Quizzes are playful, feedback is gentle, and progress belongs to the family alone.',
        },
        ar: {
            introduction:
                'نعلّم علوم الدين كما تُعلَّم أفضل ما يكون: بلغة القرآن، بالتكرار والرفق، وبمراجعة يثق بها الوالدان.',
            reviewTitle: 'ثلاث مراجعات قبل نشر أي درس',
            reviewBody:
                'يراجع محرّر لغوي التشكيل، ويراجع عالم المعنى، ويراجع معلّم مناسبة الإيقاع للعمر. لا يصل درس إلى طفل دون توقيعات الثلاثة.',
            arabicTitle: 'العربية هي الدرس لا زخرفًا له',
            arabicBody:
                'الصوت والنص والقصص والاختبارات كلها بالعربية الفصحى المشكولة. والترجمات مادة مساندة للوالد، لا بديلًا عن الدرس.',
            paceTitle: 'دروس قصيرة وتطبيق حقيقي',
            paceBody:
                'لكل فئة عمرية طول درسها وواجهتها. الاختبارات تفاعلية، والتغذية راجعة لطيفة، والتقدم ملك للأسرة وحدها.',
        },
        fr: {
            introduction:
                'Nous transmettons le savoir islamique comme il se doit : dans la langue du Coran, avec douceur, répétition et une relecture de confiance.',
            reviewTitle: 'Trois relectures avant chaque publication',
            reviewBody:
                'Un correcteur vérifie la vocalisation, un savant vérifie le sens et un enseignant vérifie le rythme adapté à l’âge. Rien n’est publié sans ces trois validations.',
            arabicTitle: 'L’arabe est le cours, pas un décor',
            arabicBody:
                'Voix, texte, histoires et quiz sont en arabe classique entièrement vocalisé. Les traductions aident le parent mais ne remplacent jamais la leçon.',
            paceTitle: 'Des leçons courtes et une vraie pratique',
            paceBody:
                'Chaque tranche d’âge a sa durée et son interface. Les quiz sont ludiques, les retours bienveillants et la progression reste privée.',
        },
    };
    const copy = copies[locale] ?? copies.en;

    const steps = [
        {
            Icon: Languages,
            title: t('home.step1Title'),
            body: t('home.step1Body'),
        },
        {
            Icon: GraduationCap,
            title: t('home.step2Title'),
            body: t('home.step2Body'),
        },
        {
            Icon: ShieldCheck,
            title: t('home.step3Title'),
            body: t('home.step3Body'),
        },
    ];

    const reviews = [
        { Icon: ScrollText, label: locale === 'ar' ? 'مراجعة لغوية' : locale === 'fr' ? 'Relecture linguistique' : 'Linguistic review' },
        { Icon: BookOpenCheck, label: locale === 'ar' ? 'مراجعة شرعية' : locale === 'fr' ? 'Relecture religieuse' : 'Scholarly review' },
        { Icon: Sparkles, label: locale === 'ar' ? 'مراجعة تربوية' : locale === 'fr' ? 'Relecture pédagogique' : 'Educational review' },
    ];

    return (
        <>
            <Head title={t('method.title')} />
            <PageHero eyebrow={t('nav.method')} title={t('method.title')} subtitle={t('method.subtitle')} />

            <section className="lma-container py-12 sm:py-16">
                <p className={cn('max-w-3xl text-lg leading-loose text-muted-foreground', arabic)}>
                    {copy.introduction}
                </p>
                <ol className="mt-10 grid gap-5 md:grid-cols-3">
                    {steps.map(({ Icon, title, body }, index) => (
                        <li key={title} className="rounded-2xl border bg-card p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="grid size-11 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                                    <Icon className="size-5" aria-hidden="true" />
                                </span>
                                <span className="font-display text-3xl font-black text-teal-100 dark:text-teal-900/40" aria-hidden="true">
                                    0{index + 1}
                                </span>
                            </div>
                            <h2 className="mt-4 text-lg font-bold">{title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="border-y bg-muted/30 py-12 sm:py-16">
                <div className="lma-container grid gap-10 lg:grid-cols-2">
                    <div>
                        <h2 className={cn('font-display text-3xl font-extrabold', arabic)}>{copy.reviewTitle}</h2>
                        <p className={cn('mt-4 leading-loose text-muted-foreground', arabic)}>{copy.reviewBody}</p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {reviews.map(({ Icon, label }) => (
                                <span key={label} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-bold">
                                    <Icon className="size-3.5 text-teal-600" aria-hidden="true" />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                        <div>
                            <h3 className={cn('text-lg font-bold', arabic)}>{copy.arabicTitle}</h3>
                            <p className={cn('mt-2 text-sm leading-loose text-muted-foreground', arabic)}>{copy.arabicBody}</p>
                        </div>
                        <div className="border-t pt-6">
                            <h3 className={cn('text-lg font-bold', arabic)}>{copy.paceTitle}</h3>
                            <p className={cn('mt-2 text-sm leading-loose text-muted-foreground', arabic)}>{copy.paceBody}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="lma-container py-12 text-center sm:py-16">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-300">
                    {t('home.trustNoAds')}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button asChild>
                        <Link href="/free-lessons">{t('nav.freeLessons')}</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/courses">{t('home.ctaPrimary')}</Link>
                    </Button>
                </div>
            </section>
        </>
    );
}
