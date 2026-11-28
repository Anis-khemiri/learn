import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Award, BookOpenCheck, Clock3, GraduationCap, Plus, Sparkles, Users } from 'lucide-react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { EmptyState } from '@/components/lma/empty-state';
import { ProgressBar } from '@/components/lma/progress-bar';
import { StatCard } from '@/components/lma/stat-card';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import type { SharedProps } from '@/types/shared';

type Child = {
    id: number;
    public_id: string;
    display_name: string;
    avatar_key: string;
    age: number;
    age_group: string | null;
    courses_count: number;
    last_active_at: string | null;
    active: boolean;
};

type ProgressRow = {
    child_name: string | null;
    course_title: string | null;
    course_slug: string | null;
    percent: number;
    completed: boolean;
    updated_at: string | null;
};

type Attempt = {
    child_name: string | null;
    quiz_title: string | null;
    score: number;
    max_score: number;
    passed: boolean;
    date: string | null;
};

type Activity = {
    child_name: string | null;
    type: string;
    occurred_at: string | null;
};

type PageProps = {
    children: Child[];
    stats: {
        children: number;
        courses: number;
        learning_minutes: number;
        certificates: number;
    };
    progress: ProgressRow[];
    attempts: Attempt[];
    activity: Activity[];
};

export default function ParentDashboard({ children, stats, progress, attempts, activity }: PageProps) {
    const { t, locale } = useI18n();
    const parentName = usePage<SharedProps>().props.auth.user?.name ?? '';
    const enterForm = useForm({});

    const activityLabel = (type: string) => {
        switch (type) {
            case 'lesson_completed':
                return locale === 'ar' ? 'درس مكتمل' : 'Lesson completed';
            case 'quiz_submitted':
                return locale === 'ar' ? 'اختبار مُرسل' : 'Quiz submitted';
            case 'course_completed':
                return locale === 'ar' ? 'كورس مكتمل' : 'Course completed';
            default:
                return type.replaceAll('_', ' ');
        }
    };

    return (
        <>
            <Head title={t('parent.dashboard')} />

            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                            {t('parent.greeting', { name: parentName })}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t('parent.overview')}</p>
                    </div>
                    <Button asChild>
                        <Link href="/parent/children/create">
                            <Plus className="size-4" />
                            {t('parent.addChild')}
                        </Link>
                    </Button>
                </header>

                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t('parent.overview')}>
                    <StatCard label={t('parent.statChildren')} value={stats.children} icon={Users} tone="teal" />
                    <StatCard label={t('parent.statCourses')} value={stats.courses} icon={BookOpenCheck} tone="sky" />
                    <StatCard label={t('parent.statMinutes')} value={stats.learning_minutes} icon={Clock3} tone="gold" />
                    <StatCard label={t('parent.statCertificates')} value={stats.certificates} icon={Award} tone="rose" />
                </section>

                <section aria-labelledby="children-heading">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 id="children-heading" className="text-lg font-bold">
                            {t('parent.childrenTitle')}
                        </h2>
                        <Link href="/parent/children" className="text-sm font-semibold text-teal-700 hover:underline">
                            {t('common.view')}
                        </Link>
                    </div>
                    {children.length === 0 ? (
                        <EmptyState
                            title={t('parent.noChildren')}
                            icon={Users}
                            action={
                                <Button asChild size="sm">
                                    <Link href="/parent/children/create">{t('parent.addChild')}</Link>
                                </Button>
                            }
                        />
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {children.map((child) => (
                                <article key={child.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <ChildAvatar avatarKey={child.avatar_key} size="lg" />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="truncate font-bold">{child.display_name}</h3>
                                                {child.active && <StatusBadge status="active" label={t('status.active')} />}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {child.age} {t('common.age')}
                                                {child.age_group ? ` · ${child.age_group}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <dl className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="rounded-lg bg-muted/60 p-2">
                                            <dt className="text-muted-foreground">{t('common.courses')}</dt>
                                            <dd className="mt-0.5 font-bold">{child.courses_count}</dd>
                                        </div>
                                        <div className="rounded-lg bg-muted/60 p-2">
                                            <dt className="text-muted-foreground">{t('common.activity')}</dt>
                                            <dd className="mt-0.5 font-bold">{child.last_active_at ?? t('common.unknown')}</dd>
                                        </div>
                                    </dl>
                                    <div className="mt-auto flex flex-wrap gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => enterForm.post(`/parent/children/${child.id}/enter`)}
                                            disabled={enterForm.processing}
                                        >
                                            <Sparkles className="size-4" />
                                            {t('parent.enterKidMode')}
                                        </Button>
                                        <Button asChild variant="outline" size="sm">
                                            <Link href={`/parent/children/${child.id}/edit`}>{t('common.edit')}</Link>
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section aria-labelledby="progress-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 id="progress-heading" className="mb-4 text-base font-bold">
                            {t('parent.recentProgress')}
                        </h2>
                        {progress.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t('parent.noActivity')}</p>
                        ) : (
                            <ul className="space-y-4">
                                {progress.map((row, index) => (
                                    <li key={`${row.course_slug ?? 'course'}-${index}`} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="truncate font-semibold">
                                                {row.course_title ?? t('common.unknown')}
                                                {row.child_name && (
                                                    <span className="ms-1 font-normal text-muted-foreground">· {row.child_name}</span>
                                                )}
                                            </span>
                                            <span className="shrink-0 text-xs font-bold text-teal-700">
                                                {row.percent}% {row.completed ? `· ${t('common.completed')}` : ''}
                                            </span>
                                        </div>
                                        <ProgressBar value={row.percent} tone={row.completed ? 'gold' : 'teal'} />
                                        {row.updated_at && (
                                            <p className="text-[11px] text-muted-foreground">{row.updated_at}</p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section aria-labelledby="quizzes-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 id="quizzes-heading" className="mb-4 text-base font-bold">
                            {t('parent.recentQuizzes')}
                        </h2>
                        {attempts.length === 0 ? (
                            <p className="text-sm text-muted-foreground">{t('parent.noActivity')}</p>
                        ) : (
                            <ul className="divide-y">
                                {attempts.map((attempt, index) => (
                                    <li key={`${attempt.quiz_title ?? 'quiz'}-${index}`} className="flex items-center justify-between gap-3 py-2.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {attempt.quiz_title ?? t('common.unknown')}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {attempt.child_name} {attempt.date ? `· ${attempt.date}` : ''}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <span className="text-sm font-bold tabular-nums">
                                                {attempt.score}/{attempt.max_score}
                                            </span>
                                            <StatusBadge
                                                status={attempt.passed ? 'passed' : 'failed'}
                                                label={attempt.passed
                                                    ? (locale === 'ar' ? 'ناجح' : 'Passed')
                                                    : (locale === 'ar' ? 'لم ينجح' : 'Not passed')}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <section aria-labelledby="activity-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 id="activity-heading" className="mb-4 text-base font-bold">
                        {t('parent.recentActivity')}
                    </h2>
                    {activity.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('parent.noActivity')}</p>
                    ) : (
                        <ul className="flex flex-wrap gap-2">
                            {activity.map((item, index) => (
                                <li
                                    key={`${item.type}-${index}`}
                                    className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold"
                                >
                                    <GraduationCap className="me-1 inline size-3.5" aria-hidden="true" />
                                    {item.child_name ? `${item.child_name}: ` : ''}
                                    {activityLabel(item.type)}
                                    {item.occurred_at ? ` · ${item.occurred_at}` : ''}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}
