import { Head, Link } from '@inertiajs/react';
import { BookOpenCheck, HeartHandshake, Languages, ShieldCheck } from 'lucide-react';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type PageProps = Record<string, unknown>;

type Copy = {
    storyTitle: string;
    storyOne: string;
    storyTwo: string;
    valuesTitle: string;
    parentTitle: string;
    parentBody: string;
};

export default function About(_props: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const copies: Record<string, Copy> = {
        en: {
            storyTitle: 'Why we built this academy',
            storyOne:
                'Little Muslim Academy began with a simple problem: parents wanted their children to learn Islamic knowledge through beautiful, fully-vocalized Arabic, but the available platforms were noisy, crowded and unsafe.',
            storyTwo:
                'So we built a quiet place. Every lesson is reviewed for language, meaning and age-appropriateness before publication. Children learn in Arabic; parents keep control from a private dashboard.',
            valuesTitle: 'What we never compromise on',
            parentTitle: 'Designed around parents',
            parentBody:
                'One parent account serves the whole family. Children never need an email address or a password, profiles are never public, and there are no ads or chat rooms anywhere in the product.',
        },
        ar: {
            storyTitle: 'لماذا أنشأنا هذه الأكاديمية؟',
            storyOne:
                'بدأت أكاديمية المسلم الصغير بسؤال بسيط: كيف يتعلم أطفالنا علوم الدين عبر العربية الفصحى المشكولة الجميلة، دون منصات مزدحمة وغير آمنة؟',
            storyTwo:
                'فبنينا مكانًا هادئًا. كل درس يُراجَع لغويًا ومعنىً ومناسبًا للعمر قبل نشره. يتعلم الطفل بالعربية، ويبقى القرار بيد الوالدين في لوحة خاصة.',
            valuesTitle: 'ما لا نتنازل عنه أبدًا',
            parentTitle: 'صممناها حول الوالدين',
            parentBody:
                'حساب والد واحد يكفي لكل الأسرة. لا يحتاج الطفل إلى بريد أو كلمة مرور، ولا تظهر ملفاته للعامة، ولا توجد إعلانات أو محادثات في المنصة.',
        },
        fr: {
            storyTitle: 'Pourquoi nous avons créé cette académie',
            storyOne:
                'Little Muslim Academy est née d’un besoin simple : apprendre l’islam aux enfants à travers un arabe magnifiquement vocalisé, sans plateformes bruyantes ni espaces non sécurisés.',
            storyTwo:
                'Nous avons donc construit un espace calme. Chaque leçon est relue sur le plan linguistique, religieux et pédagogique avant publication. L’enfant apprend en arabe, le parent garde le contrôle.',
            valuesTitle: 'Nos engagements',
            parentTitle: 'Conçue pour les parents',
            parentBody:
                'Un seul compte parent suffit pour toute la famille. Les enfants n’ont ni adresse e-mail ni mot de passe, leurs profils ne sont jamais publics, et il n’y a ni publicité ni chat.',
        },
    };
    const copy = copies[locale] ?? copies.en;

    const values = [
        { Icon: Languages, title: t('home.trustArabic') },
        { Icon: BookOpenCheck, title: t('home.trustReviewed') },
        { Icon: ShieldCheck, title: t('home.trustNoAds') },
        { Icon: HeartHandshake, title: t('home.step1Body') },
    ];

    return (
        <>
            <Head title={t('about.title')} />
            <PageHero eyebrow={t('nav.about')} title={t('about.title')} subtitle={t('about.subtitle')} />

            <div className="lma-container grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
                <section aria-labelledby="about-story">
                    <h2 id="about-story" className={cn('font-display text-3xl font-extrabold', arabic)}>
                        {copy.storyTitle}
                    </h2>
                    <div className="mt-6 space-y-4 leading-loose text-muted-foreground">
                        <p className={arabic}>{copy.storyOne}</p>
                        <p className={arabic}>{copy.storyTwo}</p>
                    </div>
                </section>

                <section aria-labelledby="about-values" className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    <h2 id="about-values" className={cn('font-display text-2xl font-extrabold', arabic)}>
                        {copy.valuesTitle}
                    </h2>
                    <ul className="mt-6 space-y-4">
                        {values.map(({ Icon, title }) => (
                            <li key={title} className="flex items-start gap-3 text-sm">
                                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                                    <Icon className="size-4" aria-hidden="true" />
                                </span>
                                <span className="pt-1.5">{title}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section className="border-y bg-muted/30 py-12 sm:py-16">
                <div className="lma-container grid items-center gap-8 md:grid-cols-[1fr_auto]">
                    <div>
                        <h2 className={cn('font-display text-2xl font-extrabold sm:text-3xl', arabic)}>
                            {copy.parentTitle}
                        </h2>
                        <p className={cn('mt-4 max-w-2xl leading-loose text-muted-foreground', arabic)}>
                            {copy.parentBody}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button asChild>
                            <Link href="/method">{t('nav.method')}</Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/courses">{t('nav.courses')}</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </>
    );
}
