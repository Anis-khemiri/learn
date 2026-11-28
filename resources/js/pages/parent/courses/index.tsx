import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpenCheck, CalendarDays, CircleCheck, ShoppingBag } from 'lucide-react';
import type { FormEvent } from 'react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { ProgressBar } from '@/components/lma/progress-bar';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type Child = {
    id: number;
    display_name: string;
    avatar_key: string;
};

type Enrollment = {
    id: number;
    child_id: number;
    child_name: string | null;
    course_title: string | null;
    course_slug: string | null;
    granted_at: string | null;
    expires_at: string | null;
    source: string;
    /** Optional: included when the backend exposes course progress for an enrolment. */
    percent?: number | null;
    completed?: boolean;
};

type PurchasedCourse = {
    id: number;
    title: string | null;
    title_ar: string | null;
};

type PageProps = {
    children: Child[];
    enrollments: Enrollment[];
    purchasedCourses: PurchasedCourse[];
};

const selectClass =
    'border-input flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';

export default function ParentCourses({ children, enrollments, purchasedCourses }: PageProps) {
    const { t, locale } = useI18n();

    const form = useForm<{ child_id: string; course_id: string }>({
        child_id: '',
        course_id: '',
    });

    const canAssign = children.length > 0 && purchasedCourses.length > 0;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (canAssign) {
            form.post('/parent/courses/assign', { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title={t('parent.coursesTitle')} />

            <div className="space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                            {t('parent.coursesTitle')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t('parent.coursesSubtitle')}</p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/cart">
                            <ShoppingBag className="size-4" />
                            {t('nav.cart')}
                        </Link>
                    </Button>
                </header>

                <section aria-labelledby="assign-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 id="assign-heading" className="mb-4 text-base font-bold">
                        {t('parent.assignCourse')}
                    </h2>
                    {!canAssign ? (
                        <p className="text-sm text-muted-foreground">
                            {children.length === 0 ? t('parent.noChildren') : t('parent.noPurchases')}
                            {' '}
                            <Link href="/courses" className="font-semibold text-teal-700 hover:underline">
                                {t('cart.browse')}
                            </Link>
                        </p>
                    ) : (
                        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                            <div className="space-y-1.5">
                                <label htmlFor="child_id" className="block text-sm font-semibold">
                                    {t('parent.selectChild')}
                                </label>
                                <select
                                    id="child_id"
                                    className={selectClass}
                                    required
                                    value={form.data.child_id}
                                    onChange={(event) => form.setData('child_id', event.target.value)}
                                >
                                    <option value="">{t('parent.selectChild')}</option>
                                    {children.map((child) => (
                                        <option key={child.id} value={child.id}>
                                            {child.display_name}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.child_id && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {form.errors.child_id}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="course_id" className="block text-sm font-semibold">
                                    {t('parent.selectCourse')}
                                </label>
                                <select
                                    id="course_id"
                                    className={selectClass}
                                    required
                                    value={form.data.course_id}
                                    onChange={(event) => form.setData('course_id', event.target.value)}
                                >
                                    <option value="">{t('parent.selectCourse')}</option>
                                    {purchasedCourses.map((course) => (
                                        <option key={course.id} value={course.id}>
                                            {locale === 'ar' && course.title_ar ? course.title_ar : course.title ?? course.title_ar ?? ''}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.course_id && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {form.errors.course_id}
                                    </p>
                                )}
                            </div>

                            <Button type="submit" disabled={form.processing} className="min-h-10">
                                {form.processing ? t('common.saving') : t('common.assign')}
                            </Button>
                        </form>
                    )}
                </section>

                <section aria-labelledby="enrollments-heading">
                    <h2 id="enrollments-heading" className="mb-3 text-lg font-bold">
                        {t('common.courses')}
                    </h2>
                    {enrollments.length === 0 ? (
                        <EmptyState
                            title={t('parent.noEnrollments')}
                            description={t('parent.coursesSubtitle')}
                            icon={BookOpenCheck}
                        />
                    ) : (
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {enrollments.map((enrollment) => {
                                const child = children.find((item) => item.id === enrollment.child_id);
                                const percent = enrollment.percent ?? null;
                                return (
                                    <article key={enrollment.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <ChildAvatar avatarKey={child?.avatar_key} size="md" />
                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate font-bold">
                                                    {enrollment.course_title ?? t('common.unknown')}
                                                </h3>
                                                <p className="text-xs text-muted-foreground">
                                                    {t('common.child')}: {enrollment.child_name ?? child?.display_name ?? t('common.unknown')}
                                                </p>
                                            </div>
                                        </div>

                                        {percent !== null && (
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-semibold text-muted-foreground">
                                                        {t('common.progress')}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 font-bold">
                                                        {enrollment.completed && <CircleCheck className="size-3.5 text-teal-600" />}
                                                        {percent}%
                                                    </span>
                                                </div>
                                                <ProgressBar value={percent} tone={enrollment.completed ? 'gold' : 'teal'} />
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays className="size-3.5" />
                                                {enrollment.granted_at ?? t('common.unknown')}
                                            </span>
                                            {enrollment.expires_at && <span>{t('common.date')}: {enrollment.expires_at}</span>}
                                            <span>{enrollment.source}</span>
                                        </div>

                                        <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                                            {enrollment.course_slug && (
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/courses/${enrollment.course_slug}`}>
                                                        {t('common.viewCourse')}
                                                    </Link>
                                                </Button>
                                            )}
                                            <ConfirmAction
                                                action={`/parent/enrollments/${enrollment.id}`}
                                                message={t('parent.revokeConfirm')}
                                            >
                                                {t('common.revoke')}
                                            </ConfirmAction>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
