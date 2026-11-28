import { Head, Link, useForm } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Check,
    ChevronDown,
    Clock,
    GraduationCap,
    LockKeyhole,
    PlayCircle,
    Sparkles,
    UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { CourseCard } from '@/components/lma/course-card';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { CourseCardData } from '@/types/shared';

type Lesson = {
    id: number;
    title: string | null;
    title_ar: string | null;
    duration_seconds: number;
    is_preview: boolean;
    has_video: boolean;
};

type Section = {
    id: number;
    title: string | null;
    title_ar: string | null;
    lessons: Lesson[];
};

type CourseDetail = CourseCardData & {
    description: string | null;
    objectives: string[];
    objectives_ar: string[];
    certificate_enabled: boolean;
    estimated_minutes: number;
    instructor: string | null;
    enrolled: boolean;
    product: {
        id: number;
        slug: string;
        name: string | null;
        features: string[];
        price: number;
        currency: string;
        formatted: string;
    } | null;
    sections: Section[];
};

type PageProps = {
    course: CourseDetail;
    related: CourseCardData[];
};

export default function CourseShow({ course, related }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const cart = useForm<{ product_id: number }>({ product_id: course.product?.id ?? 0 });

    const displayTitle = locale === 'ar'
        ? (course.title_ar ?? course.title ?? '')
        : (course.title ?? course.title_ar ?? '');
    const primaryObjectives = locale === 'ar' && course.objectives_ar.length > 0
        ? course.objectives_ar
        : course.objectives;
    const secondaryObjectives = locale === 'ar' ? [] : course.objectives_ar;

    const addToCart = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        cart.post('/cart/items', { preserveScroll: true });
    };

    return (
        <>
            <Head title={displayTitle || t('common.course')} />

            <PageHero
                eyebrow={course.category?.name ?? t('common.course')}
                title={displayTitle || t('common.course')}
                subtitle={locale !== 'ar' || !course.title_ar ? (course.subtitle ?? undefined) : undefined}
            >
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    {course.age_group && (
                        <Link
                            href={`/courses/age/${course.age_group.code}`}
                            className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-200"
                        >
                            {course.age_group.min_age}–{course.age_group.max_age} {t('common.age')}
                        </Link>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="size-4" aria-hidden="true" />
                        {course.lessons_count} {t('common.lessons')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-4" aria-hidden="true" />
                        {course.minutes || course.estimated_minutes} {t('common.minutes')}
                    </span>
                    {course.instructor && (
                        <span className="inline-flex items-center gap-1.5">
                            <UserRound className="size-4" aria-hidden="true" />
                            {course.instructor}
                        </span>
                    )}
                    {course.is_featured && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-800 dark:bg-gold-900/40 dark:text-gold-100">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                            {t('common.featured')}
                        </span>
                    )}
                </div>
            </PageHero>

            <div className="lma-container grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-14">
                <div className="min-w-0 space-y-10">
                    {locale !== 'ar' && course.title_ar && course.title_ar !== displayTitle && (
                        <div className="rounded-2xl border-s-4 border-teal-500 bg-teal-50/60 p-5 dark:bg-teal-950/30">
                            <h2 className="arabic-text font-display text-2xl font-extrabold leading-loose text-teal-900 dark:text-teal-100 sm:text-3xl">
                                {course.title_ar}
                            </h2>
                        </div>
                    )}

                    {course.description && (
                        <section aria-labelledby="course-description">
                            <h2 id="course-description" className="font-display text-2xl font-extrabold">
                                {locale === 'ar' ? 'عن الكورس' : locale === 'fr' ? 'À propos du cours' : 'About this course'}
                            </h2>
                            <p className={cn('mt-4 whitespace-pre-line leading-loose text-muted-foreground', arabic)}>
                                {course.description}
                            </p>
                        </section>
                    )}

                    {primaryObjectives.length > 0 && (
                        <section aria-labelledby="course-objectives">
                            <h2 id="course-objectives" className="font-display text-2xl font-extrabold">
                                {t('courses.objectives')}
                            </h2>
                            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                {primaryObjectives.map((objective, index) => (
                                    <li key={`${objective}-${index}`} className={cn('flex items-start gap-2 rounded-xl border bg-card p-4 text-sm', arabic)}>
                                        <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                                        <span>{objective}</span>
                                    </li>
                                ))}
                            </ul>
                            {secondaryObjectives.length > 0 && (
                                <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/50 p-4 dark:border-teal-800 dark:bg-teal-950/30">
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                                        {locale === 'fr' ? 'Objectifs en arabe' : 'Arabic learning objectives'}
                                    </p>
                                    <ul className="mt-3 space-y-2">
                                        {secondaryObjectives.map((objective, index) => (
                                            <li key={`${objective}-${index}`} className="arabic-text flex items-start gap-2 text-sm leading-loose">
                                                <Check className="mt-2 size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                                <span>{objective}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </section>
                    )}

                    <section aria-labelledby="course-curriculum">
                        <h2 id="course-curriculum" className="font-display text-2xl font-extrabold">
                            {t('courses.curriculum')}
                        </h2>
                        {course.sections.length === 0 ? (
                            <p className="mt-4 rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                                {t('courses.noCurriculum')}
                            </p>
                        ) : (
                            <div className="mt-4 space-y-3">
                                {course.sections.map((section) => (
                                    <details
                                        key={section.id}
                                        className="group overflow-hidden rounded-xl border bg-card"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-muted/40 p-4 marker:hidden">
                                            <span className="min-w-0">
                                                <span className={cn('block font-bold', arabic)}>
                                                    {locale === 'ar'
                                                        ? (section.title_ar ?? section.title)
                                                        : (section.title ?? section.title_ar)}
                                                </span>
                                                {locale !== 'ar' && section.title_ar && section.title_ar !== section.title && (
                                                    <span className="arabic-text mt-1 block text-sm leading-loose text-muted-foreground">
                                                        {section.title_ar}
                                                    </span>
                                                )}
                                                <span className="mt-1 block text-xs text-muted-foreground">
                                                    {section.lessons.length} {t('common.lessons')}
                                                </span>
                                            </span>
                                            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                                        </summary>
                                        <ul className="divide-y">
                                            {section.lessons.map((lesson) => (
                                                <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                                                            {lesson.is_preview && lesson.has_video ? (
                                                                <PlayCircle className="size-4" aria-hidden="true" />
                                                            ) : (
                                                                <LockKeyhole className="size-4" aria-hidden="true" />
                                                            )}
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className={cn('block text-sm font-semibold', arabic)}>
                                                                {locale === 'ar'
                                                                    ? (lesson.title_ar ?? lesson.title)
                                                                    : (lesson.title ?? lesson.title_ar)}
                                                            </span>
                                                            {locale !== 'ar' && lesson.title_ar && lesson.title_ar !== lesson.title && (
                                                                <span className="arabic-text block text-xs leading-loose text-muted-foreground">
                                                                    {lesson.title_ar}
                                                                </span>
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xs text-muted-foreground">
                                                            {Math.round(lesson.duration_seconds / 60)} {t('courses.minutes')}
                                                        </span>
                                                        {lesson.is_preview && lesson.has_video && (
                                                            <Link
                                                                href={`/free-lessons#lesson-${lesson.id}`}
                                                                className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-teal-700"
                                                            >
                                                                <PlayCircle className="size-3" aria-hidden="true" />
                                                                {t('courses.freePreview')}
                                                            </Link>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </details>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        {course.thumbnail ? (
                            <img src={course.thumbnail} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                        ) : (
                            <div className="pattern-dots grid aspect-video place-items-center bg-teal-50 text-teal-600/40 dark:bg-teal-950 dark:text-teal-300/30">
                                <GraduationCap className="size-14" aria-hidden="true" />
                            </div>
                        )}
                        <div className="space-y-4 p-5">
                            <div className="flex items-end justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                        {t('common.price')}
                                    </p>
                                    <p className="font-display text-2xl font-extrabold text-teal-700 dark:text-teal-300">
                                        {course.price?.formatted ?? t('common.free')}
                                    </p>
                                </div>
                                {course.price?.compare_at && (
                                    <span className="text-sm text-muted-foreground line-through">
                                        {course.price.compare_at.toFixed(2)} {course.price.currency}
                                    </span>
                                )}
                            </div>

                            {course.enrolled && (
                                <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-200">
                                    <Check className="size-3.5" aria-hidden="true" />
                                    {t('courses.enrolled')}
                                </p>
                            )}
                            {course.enrolled ? (
                                <Button asChild className="w-full">
                                    <Link href="/parent/courses">
                                        {t('common.continue')}
                                        <GraduationCap className="size-4" aria-hidden="true" />
                                    </Link>
                                </Button>
                            ) : course.product ? (
                                <form onSubmit={addToCart} className="space-y-2">
                                    <input type="hidden" name="product_id" value={cart.data.product_id} />
                                    <Button type="submit" className="w-full" disabled={cart.processing}>
                                        <GraduationCap className="size-4" aria-hidden="true" />
                                        {t('courses.addToCart')}
                                    </Button>
                                    {cart.errors.product_id && (
                                        <p role="alert" className="text-xs font-medium text-red-600">
                                            {cart.errors.product_id}
                                        </p>
                                    )}
                                </form>
                            ) : (
                                <Button asChild className="w-full">
                                    <Link href="/free-lessons">
                                        <PlayCircle className="size-4" aria-hidden="true" />
                                        {t('common.startLearning')}
                                    </Link>
                                </Button>
                            )}

                            {course.product?.features && course.product.features.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-bold">{t('courses.includes')}</h3>
                                    <ul className="mt-3 space-y-2">
                                        {course.product.features.map((feature, index) => (
                                            <li key={`${feature}-${index}`} className={cn('flex items-start gap-2 text-xs text-muted-foreground', arabic)}>
                                                <Check className="mt-0.5 size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {course.certificate_enabled && (
                                <p className="flex items-start gap-2 border-t pt-4 text-xs text-muted-foreground">
                                    <Award className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                                    {t('courses.certificate')}
                                </p>
                            )}
                            <p className="flex items-start gap-2 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
                                <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                {t('pricing.guarantee')}
                            </p>
                        </div>
                    </div>
                </aside>
            </div>

            {related.length > 0 && (
                <section className="border-t bg-muted/30 py-12 sm:py-16">
                    <div className="lma-container">
                        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t('courses.related')}</h2>
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <CourseCard key={item.id} course={item} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
