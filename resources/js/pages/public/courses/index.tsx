import { Head, Link, useForm } from '@inertiajs/react';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { CourseCard } from '@/components/lma/course-card';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { Pagination } from '@/components/lma/pagination';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { CourseCardData, Paginated } from '@/types/shared';

type Filters = {
    q: string | null;
    age: string | null;
    category: string | null;
    featured: boolean;
};

type AgeOption = {
    code: string;
    name: string;
    min_age: number;
    max_age: number;
};

type CategoryOption = {
    slug: string;
    name: string | null;
};

type PageProps = {
    courses: Paginated<CourseCardData>;
    filters: Filters;
    ageGroups: AgeOption[];
    categories: CategoryOption[];
};

export default function CoursesIndex({ courses, filters, ageGroups, categories }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const form = useForm<{ q: string; age: string; category: string; featured: boolean }>({
        q: filters.q ?? '',
        age: filters.age ?? '',
        category: filters.category ?? '',
        featured: filters.featured,
    });

    useEffect(() => {
        form.setData({
            q: filters.q ?? '',
            age: filters.age ?? '',
            category: filters.category ?? '',
            featured: filters.featured,
        });
    }, [filters.q, filters.age, filters.category, filters.featured]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.get('/courses', { preserveScroll: true, preserveState: true });
    };

    const resetFilters = () => {
        form.setData({ q: '', age: '', category: '', featured: false });
        form.get('/courses', { preserveScroll: true, preserveState: true });
    };

    const hrefFor = (next: Partial<Filters>) => {
        const values = { ...filters, ...next };
        const params = new URLSearchParams();

        if (values.q) {
            params.set('q', values.q);
        }
        if (values.age) {
            params.set('age', values.age);
        }
        if (values.category) {
            params.set('category', values.category);
        }
        if (values.featured) {
            params.set('featured', '1');
        }

        const query = params.toString();
        return query ? `/courses?${query}` : '/courses';
    };

    return (
        <>
            <Head title={t('courses.title')} />
            <PageHero eyebrow={t('nav.courses')} title={t('courses.title')} subtitle={t('courses.subtitle')} />

            <div className="lma-container py-10 sm:py-12">
                <form
                    onSubmit={submit}
                    className="grid gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto_auto] lg:items-end"
                >
                    <div className="space-y-1.5">
                        <Label htmlFor="course-search">{t('common.search')}</Label>
                        <div className="relative">
                            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                            <Input
                                id="course-search"
                                type="search"
                                value={form.data.q}
                                onChange={(event) => form.setData('q', event.target.value)}
                                placeholder={t('courses.searchPlaceholder')}
                                className="ps-9"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="course-age">{t('common.age')}</Label>
                        <select
                            id="course-age"
                            value={form.data.age}
                            onChange={(event) => form.setData('age', event.target.value)}
                            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="">{t('courses.allAges')}</option>
                            {ageGroups.map((group) => (
                                <option key={group.code} value={group.code}>
                                    {group.name} ({group.min_age}–{group.max_age})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="course-category">{t('common.filter')}</Label>
                        <select
                            id="course-category"
                            value={form.data.category}
                            onChange={(event) => form.setData('category', event.target.value)}
                            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="">{t('courses.allCategories')}</option>
                            {categories.map((category) => (
                                <option key={category.slug} value={category.slug}>
                                    {category.name ?? category.slug}
                                </option>
                            ))}
                        </select>
                    </div>

                    <label className="flex h-10 items-center gap-2 text-sm font-medium">
                        <Checkbox
                            id="course-featured"
                            checked={form.data.featured}
                            onCheckedChange={(checked) => form.setData('featured', checked === true)}
                        />
                        <span className="inline-flex items-center gap-1">
                            <Sparkles className="size-3.5 text-gold-600" aria-hidden="true" />
                            {t('common.featured')}
                        </span>
                    </label>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={form.processing} className="flex-1 lg:flex-none">
                            <SlidersHorizontal className="size-4" aria-hidden="true" />
                            {t('common.filter')}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={resetFilters}
                        >
                            {t('common.reset')}
                        </Button>
                    </div>
                </form>

                <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
                    <Link
                        href={hrefFor({ age: null, category: null, featured: false })}
                        className={cn(
                            'rounded-full border px-3 py-1.5 font-semibold',
                            !filters.age && !filters.category && !filters.featured
                                ? 'border-teal-600 bg-teal-600 text-white'
                                : 'bg-card hover:bg-muted',
                        )}
                    >
                        {t('common.all')}
                    </Link>
                    {ageGroups.map((group) => (
                        <Link
                            key={group.code}
                            href={hrefFor({ age: group.code })}
                            className={cn(
                                'rounded-full border px-3 py-1.5 font-semibold',
                                filters.age === group.code
                                    ? 'border-teal-600 bg-teal-600 text-white'
                                    : 'bg-card hover:bg-muted',
                            )}
                        >
                            {group.name} · {group.min_age}–{group.max_age}
                        </Link>
                    ))}
                </div>

                <p className="mt-8 text-sm font-medium text-muted-foreground" aria-live="polite">
                    {courses.total} {t('common.courses')}
                </p>

                {courses.data.length > 0 ? (
                    <>
                        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.data.map((course) => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                        <div className="mt-10">
                            <Pagination page={courses} />
                        </div>
                    </>
                ) : (
                    <div className="mt-4">
                        <EmptyState
                            title={t('courses.empty')}
                            icon={Search}
                            action={
                                <Button asChild variant="outline">
                                    <Link href="/courses">{t('common.reset')}</Link>
                                </Button>
                            }
                        />
                    </div>
                )}

                <p className={cn('mt-8 text-center text-sm text-muted-foreground', arabic)}>
                    {locale === 'ar'
                        ? 'جميع الدروس مشكولة بالكامل ومراجَعة قبل النشر.'
                        : locale === 'fr'
                          ? 'Toutes les leçons sont vocalisées et relues avant publication.'
                          : 'Every lesson is fully vocalized and reviewed before publication.'}
                </p>
            </div>
        </>
    );
}
