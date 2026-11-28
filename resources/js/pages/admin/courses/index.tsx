import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpen, Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type CourseRow = {
    id: number;
    slug: string;
    title: string | null;
    title_ar: string | null;
    status: string;
    is_featured: boolean;
    lessons_count: number;
    age_group: string | null;
    price: number | null;
    currency: string | null;
    published_at: string | null;
};

type PageProps = {
    courses: Paginated<CourseRow>;
    filters: { q: string | null; status: string | null };
    statuses: string[];
};

export default function AdminCoursesIndex({ courses, filters, statuses }: PageProps) {
    const { t } = useI18n();
    const filterForm = useForm({
        q: filters.q ?? '',
        status: filters.status ?? '',
    });

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        filterForm.get('/admin/courses', { preserveState: true, preserveScroll: true });
    };

    return (
        <>
            <Head title="Courses | Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">Courses</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage catalog content and the publication pipeline.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/courses/create">
                            <Plus className="size-4" aria-hidden="true" />
                            {t('common.create')} course
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">{t('common.filter')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={applyFilters}
                            className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_auto] sm:items-end"
                        >
                            <Field label={t('common.search')} htmlFor="course-search">
                                <Input
                                    id="course-search"
                                    value={filterForm.data.q}
                                    onChange={(event) => filterForm.setData('q', event.target.value)}
                                    placeholder="Search Arabic or English title…"
                                />
                            </Field>
                            <Field label={t('common.status')} htmlFor="course-status">
                                <select
                                    id="course-status"
                                    value={filterForm.data.status}
                                    onChange={(event) =>
                                        filterForm.setData('status', event.target.value)
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="">{t('common.all')}</option>
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status.replaceAll('_', ' ')}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Button type="submit" disabled={filterForm.processing}>
                                {t('common.filter')}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {courses.data.length === 0 ? (
                    <EmptyState
                        icon={BookOpen}
                        title="No courses found"
                        description="Try a different search or create the first course."
                        action={
                            <Button asChild variant="outline" size="sm">
                                <Link href="/admin/courses/create">New course</Link>
                            </Button>
                        }
                    />
                ) : (
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[52rem] text-sm">
                                <thead className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 text-start font-semibold">Course</th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.status')}
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.lessons')}
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.age')}
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.price')}
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">Published</th>
                                        <th className="px-4 py-3 text-end font-semibold">
                                            {t('common.actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {courses.data.map((course) => (
                                        <tr key={course.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-0.5">
                                                    <Link
                                                        href={`/admin/courses/${course.id}/edit`}
                                                        className="font-semibold hover:underline"
                                                    >
                                                        {course.title ?? course.title_ar ?? course.slug}
                                                    </Link>
                                                    <span className="text-xs text-muted-foreground" dir="rtl">
                                                        {course.title_ar ?? '—'}
                                                    </span>
                                                    {course.is_featured && (
                                                        <span className="w-fit rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-800 dark:bg-gold-900/60 dark:text-gold-100">
                                                            {t('common.featured')}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={course.status} />
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">{course.lessons_count}</td>
                                            <td className="px-4 py-3">{course.age_group ?? '—'}</td>
                                            <td className="px-4 py-3 tabular-nums">
                                                {course.price === null
                                                    ? '—'
                                                    : `${course.currency ?? ''} ${course.price}`}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {course.published_at ?? '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap items-center justify-end gap-1">
                                                    <Button asChild variant="ghost" size="sm">
                                                        <Link
                                                            href={`/admin/courses/${course.id}/curriculum`}
                                                        >
                                                            Curriculum
                                                        </Link>
                                                    </Button>
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={`/admin/courses/${course.id}/edit`}>
                                                            {t('common.edit')}
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                <Pagination page={courses} />
            </div>
        </>
    );
}
