import { Link } from '@inertiajs/react';
import { Clock, GraduationCap, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { CourseCardData } from '@/types/shared';

export function CourseCard({ course }: { course: CourseCardData }) {
    const { t, locale } = useI18n();
    const title = locale === 'ar' && course.title_ar ? course.title_ar : course.title;
    const arabicTitle = course.title_ar && locale !== 'ar' ? course.title_ar : null;

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-teal-50 dark:bg-teal-950">
                {course.thumbnail ? (
                    <img
                        src={course.thumbnail}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <span className="pattern-dots absolute inset-0 grid place-items-center text-teal-600/40 dark:text-teal-300/30">
                        <GraduationCap className="size-14" aria-hidden="true" />
                    </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-3">
                    {arabicTitle && (
                        <span className="arabic-text block text-sm font-semibold text-white/95">
                            {arabicTitle}
                        </span>
                    )}
                </span>
                {course.is_featured && (
                    <span className="absolute top-3 flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[11px] font-bold text-gold-900 shadow-sm ltr:left-3 rtl:right-3">
                        <Sparkles className="size-3" aria-hidden="true" />
                        {t('common.featured')}
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {course.age_group && (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-teal-700 dark:bg-teal-950 dark:text-teal-200">
                            {course.age_group.min_age}–{course.age_group.max_age} {t('common.age')}
                        </span>
                    )}
                    {course.category && (
                        <span className="rounded-full bg-gold-50 px-2 py-0.5 text-gold-700 dark:bg-gold-900/40 dark:text-gold-200">
                            {course.category.name}
                        </span>
                    )}
                </div>

                <h3 className="text-base font-bold leading-snug">
                    <Link href={`/courses/${course.slug}`} className="hover:text-teal-700">
                        {title}
                    </Link>
                </h3>

                {course.short_description && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {course.short_description}
                    </p>
                )}

                <div className="mt-auto flex items-center justify-between gap-3 border-t pt-3">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <GraduationCap className="size-3.5" aria-hidden="true" />
                            {course.lessons_count} {t('common.lessons')}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" aria-hidden="true" />
                            {course.minutes} {t('common.minutes')}
                        </span>
                    </div>
                    {course.price && (
                        <span className="text-sm font-extrabold text-teal-700 dark:text-teal-300">
                            {course.price.formatted}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}
