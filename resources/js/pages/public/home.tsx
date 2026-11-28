import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpenCheck,
    GraduationCap,
    Languages,
    PlayCircle,
    Quote,
    ShieldCheck,
    Sparkles,
    Star,
    UserRoundPlus,
    Tablet,
} from 'lucide-react';
import { CourseCard } from '@/components/lma/course-card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { CourseCardData, SharedProps } from '@/types/shared';

type AgeGroupCard = {
    code: string;
    name: string;
    name_ar: string;
    min_age: number;
    max_age: number;
    courses_count: number;
};

type Testimonial = {
    parent_name: string;
    country: string | null;
    quote_en: string | null;
    quote_ar: string | null;
    rating: number;
};

type FaqTeaser = {
    question: string | null;
    answer: string | null;
};

type PostTeaser = {
    slug: string;
    title: string | null;
    excerpt: string | null;
    published_at: string | null;
};

type PageProps = {
    featuredCourses: CourseCardData[];
    ageGroups: AgeGroupCard[];
    testimonials: Testimonial[];
    faqs: FaqTeaser[];
    posts: PostTeaser[];
    stats: {
        courses: number;
        lessons: number;
        minutes: number;
    };
};

export default function Home({
    featuredCourses,
    ageGroups,
    testimonials,
    faqs,
    posts,
    stats,
}: PageProps) {
    const { t, locale } = useI18n();
    const { brand } = usePage<SharedProps>().props;
    const arabic = cn(locale === 'ar' && 'arabic-text');

    const steps = [
        {
            Icon: UserRoundPlus,
            title: t('home.step1Title'),
            body: t('home.step1Body'),
        },
        {
            Icon: GraduationCap,
            title: t('home.step2Title'),
            body: t('home.step2Body'),
        },
        {
            Icon: Tablet,
            title: t('home.step3Title'),
            body: t('home.step3Body'),
        },
    ];

    const dateFormatter = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    return (
        <>
            <Head title={t('home.title')} />

            <section className="relative overflow-hidden bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-800 text-white">
                <div className="pattern-dots pointer-events-none absolute inset-0 text-white/10" aria-hidden="true" />
                <div className="lma-container relative grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
                    <div>
                        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-200">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                            {t('home.eyebrow')}
                        </p>
                        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            {t('home.title')}
                        </h1>
                        <p className="mt-6 max-w-2xl text-base leading-relaxed text-teal-50/90 sm:text-lg">
                            {t('home.subtitle')}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Button asChild size="lg" className="bg-gold-400 text-gold-950 hover:bg-gold-300">
                                <Link href="/courses">
                                    {t('home.ctaPrimary')}
                                    <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                            >
                                <Link href="/free-lessons">
                                    <PlayCircle className="size-4" aria-hidden="true" />
                                    {t('home.ctaSecondary')}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <aside className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
                        <p className="arabic-text text-2xl leading-loose text-gold-100 sm:text-3xl">
                            {brand.name_ar}
                        </p>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-start gap-3 text-sm leading-relaxed">
                                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-300" aria-hidden="true" />
                                <span>{t('home.trustNoAds')}</span>
                            </li>
                            <li className="flex items-start gap-3 text-sm leading-relaxed">
                                <BookOpenCheck className="mt-0.5 size-5 shrink-0 text-gold-300" aria-hidden="true" />
                                <span>{t('home.trustReviewed')}</span>
                            </li>
                            <li className="flex items-start gap-3 text-sm leading-relaxed">
                                <Languages className="mt-0.5 size-5 shrink-0 text-gold-300" aria-hidden="true" />
                                <span>{t('home.trustArabic')}</span>
                            </li>
                        </ul>
                    </aside>
                </div>
            </section>

            <section className="border-b bg-card/60" aria-label={t('common.progress')}>
                <div className="lma-container grid gap-6 py-8 text-center sm:grid-cols-3">
                    <div>
                        <p className="font-display text-3xl font-extrabold text-teal-700 dark:text-teal-300 sm:text-4xl">
                            {stats.courses}
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {t('home.statsCourses')}
                        </p>
                    </div>
                    <div>
                        <p className="font-display text-3xl font-extrabold text-teal-700 dark:text-teal-300 sm:text-4xl">
                            {stats.lessons}
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {t('home.statsLessons')}
                        </p>
                    </div>
                    <div>
                        <p className="font-display text-3xl font-extrabold text-teal-700 dark:text-teal-300 sm:text-4xl">
                            {stats.minutes.toLocaleString(locale)}
                        </p>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {t('home.statsMinutes')}
                        </p>
                    </div>
                </div>
            </section>

            <section className="lma-container py-14 sm:py-20">
                <div className="mx-auto max-w-2xl text-center">
                    <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t('home.byAge')}</h2>
                    <p className="mt-3 text-muted-foreground">{t('home.byAgeSubtitle')}</p>
                </div>
                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {ageGroups.map((group) => (
                        <Link
                            key={group.code}
                            href={`/courses/age/${group.code}`}
                            className="group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
                        >
                            <span className="pattern-dots pointer-events-none absolute inset-0 text-teal-600/5" aria-hidden="true" />
                            <div className="relative">
                                <p className={cn('font-display text-xl font-extrabold text-teal-800 dark:text-teal-200', arabic)}>
                                    {group.name}
                                </p>
                                {group.name_ar && group.name_ar !== group.name && (
                                    <p className="arabic-text mt-1 text-sm leading-loose text-muted-foreground">
                                        {group.name_ar}
                                    </p>
                                )}
                                <p className="mt-3 text-sm font-semibold text-muted-foreground">
                                    {group.min_age}–{group.max_age} {t('home.agesLabel')}
                                </p>
                                <div className="mt-5 flex items-center justify-between border-t pt-4">
                                    <span className="text-xs font-semibold text-muted-foreground">
                                        {group.courses_count} {t('common.courses')}
                                    </span>
                                    <ArrowRight
                                        className="size-4 text-teal-700 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {featuredCourses.length > 0 && (
                <section className="border-y bg-muted/30 py-14 sm:py-20">
                    <div className="lma-container">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t('home.featured')}</h2>
                                <p className="mt-3 text-muted-foreground">{t('home.featuredSubtitle')}</p>
                            </div>
                            <Button asChild variant="outline">
                                <Link href="/courses">
                                    {t('nav.courses')}
                                    <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                                </Link>
                            </Button>
                        </div>
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredCourses.map((course) => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="lma-container py-14 sm:py-20">
                <h2 className="text-center font-display text-3xl font-extrabold sm:text-4xl">{t('home.howItWorks')}</h2>
                <ol className="mt-10 grid gap-6 md:grid-cols-3">
                    {steps.map(({ Icon, title, body }, index) => (
                        <li key={title} className="relative rounded-2xl border bg-card p-6 shadow-sm">
                            <span className="absolute top-4 end-4 font-display text-4xl font-black text-teal-100 dark:text-teal-900/40" aria-hidden="true">
                                {index + 1}
                            </span>
                            <span className="grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                                <Icon className="size-6" aria-hidden="true" />
                            </span>
                            <h3 className="mt-4 text-lg font-bold">{title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {testimonials.length > 0 && (
                <section className="bg-teal-900 py-14 text-teal-50 sm:py-20">
                    <div className="lma-container">
                        <h2 className="text-center font-display text-3xl font-extrabold sm:text-4xl">{t('home.testimonials')}</h2>
                        <div className="mt-10 grid gap-5 md:grid-cols-3">
                            {testimonials.map((testimonial, index) => {
                                const quote = locale === 'ar'
                                    ? (testimonial.quote_ar ?? testimonial.quote_en)
                                    : (testimonial.quote_en ?? testimonial.quote_ar);
                                const rating = Math.max(0, Math.min(5, Math.round(testimonial.rating)));

                                return (
                                    <figure key={`${testimonial.parent_name}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                                        <div className="flex gap-0.5 text-gold-300" aria-label={`${rating}/5`}>
                                            {Array.from({ length: rating }).map((_, starIndex) => (
                                                <Star key={starIndex} className="size-4 fill-current" aria-hidden="true" />
                                            ))}
                                        </div>
                                        <Quote className="mt-4 size-5 text-teal-300" aria-hidden="true" />
                                        <blockquote className={cn('mt-2 text-sm leading-relaxed', locale === 'ar' && 'arabic-text')}>
                                            {quote}
                                        </blockquote>
                                        {locale !== 'ar' && testimonial.quote_ar && (
                                            <p className="arabic-text mt-3 text-sm leading-loose text-teal-200/80">
                                                {testimonial.quote_ar}
                                            </p>
                                        )}
                                        <figcaption className="mt-5 border-t border-white/10 pt-4 text-xs font-semibold">
                                            {testimonial.parent_name}
                                            {testimonial.country && <span className="font-normal text-teal-200/70"> · {testimonial.country}</span>}
                                        </figcaption>
                                    </figure>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            <div className="lma-container grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
                {faqs.length > 0 && (
                    <section>
                        <h2 className="font-display text-3xl font-extrabold">{t('home.faq')}</h2>
                        <div className="mt-6 space-y-3">
                            {faqs.slice(0, 3).map((faq, index) => (
                                <details key={`${faq.question}-${index}`} className="group rounded-xl border bg-card px-4 py-3">
                                    <summary className="cursor-pointer list-none text-sm font-bold marker:hidden">
                                        <span className={arabic}>{faq.question}</span>
                                    </summary>
                                    <p className={cn('mt-3 text-sm leading-relaxed text-muted-foreground', arabic)}>{faq.answer}</p>
                                </details>
                            ))}
                        </div>
                        <Button asChild variant="link" className="mt-4 px-0">
                            <Link href="/faq">
                                {t('common.readMore')}
                                <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                            </Link>
                        </Button>
                    </section>
                )}

                {posts.length > 0 && (
                    <section>
                        <h2 className="font-display text-3xl font-extrabold">{t('home.blog')}</h2>
                        <ul className="mt-6 divide-y rounded-2xl border bg-card">
                            {posts.map((post) => (
                                <li key={post.slug}>
                                    <Link href={`/blog/${post.slug}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 transition-colors hover:bg-muted/50">
                                        <span>
                                            <span className={cn('block text-sm font-bold', arabic)}>{post.title}</span>
                                            <span className="mt-1 block text-xs text-muted-foreground">{post.excerpt}</span>
                                        </span>
                                        <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                                            {post.published_at ? dateFormatter.format(new Date(`${post.published_at}T00:00:00`)) : ''}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Button asChild variant="link" className="mt-4 px-0">
                            <Link href="/blog">
                                {t('common.readMore')}
                                <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                            </Link>
                        </Button>
                    </section>
                )}
            </div>

            <section className="lma-container pb-16">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 px-6 py-12 text-center text-gold-950 sm:px-12 sm:py-16">
                    <div className="pattern-dots pointer-events-none absolute inset-0 text-gold-950/10" aria-hidden="true" />
                    <div className="relative mx-auto max-w-2xl">
                        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t('home.ctaTitle')}</h2>
                        <p className="mt-4 text-sm font-medium sm:text-base">{t('home.ctaBody')}</p>
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Button asChild size="lg" variant="secondary">
                                <Link href="/courses">{t('home.ctaPrimary')}</Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="border-gold-950/30 bg-transparent text-gold-950 hover:bg-white/20 hover:text-gold-950">
                                <Link href="/register">{t('nav.register')}</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
