import { Head, router } from '@inertiajs/react';
import { BookOpen, ChartNoAxesCombined, GraduationCap, ReceiptText, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { StatCard } from '@/components/lma/stat-card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type DailyPoint = {
    day: string;
    total: number;
};

type CourseCompletion = {
    course: string | null;
    started: number;
    completed: number;
    rate: number;
};

type QuizStats = {
    attempts: number;
    passed: number;
    pass_rate: number;
    avg_score: number;
};

type Totals = {
    revenue: number;
    refunded: number;
    orders: number;
    parents: number;
    children: number;
    enrollments: number;
    courses: number;
    lessons: number;
};

type PageProps = {
    range: { days: number; from: string };
    revenueByDay: DailyPoint[];
    signupsByDay: DailyPoint[];
    courseCompletion: CourseCompletion[];
    quiz: QuizStats;
    totals: Totals;
};

const DAY_OPTIONS = [7, 14, 30, 90, 365];
const number = (value: number) => new Intl.NumberFormat('en').format(value);

function BarChart({ points, label }: { points: DailyPoint[]; label: string }) {
    const max = Math.max(1, ...points.map((point) => point.total));

    if (points.length === 0) {
        return (
            <p className="py-12 text-center text-sm text-muted-foreground">
                No data for this period.
            </p>
        );
    }

    return (
        <div className="overflow-x-auto">
            <div className="flex h-52 min-w-[36rem] items-end gap-1">
                {points.map((point, index) => (
                    <div
                        key={`${point.day}-${index}`}
                        className="group flex h-full min-w-0 flex-1 flex-col justify-end gap-1"
                        title={`${point.day} · ${label}: ${number(point.total)}`}
                    >
                        <div
                            className="w-full rounded-t bg-teal-500 transition-colors group-hover:bg-teal-600"
                            style={{ height: `${Math.max(2, (point.total / max) * 100)}%` }}
                            aria-hidden="true"
                        />
                        <span className="truncate text-center text-[9px] text-muted-foreground">
                            {point.day.slice(5)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AdminReportsIndex({
    range,
    revenueByDay,
    signupsByDay,
    courseCompletion,
    quiz,
    totals,
}: PageProps) {
    const { t } = useI18n();

    const rangeRevenue = revenueByDay.reduce((sum, point) => sum + point.total, 0);
    const rangeSignups = signupsByDay.reduce((sum, point) => sum + point.total, 0);
    const dayOptions = DAY_OPTIONS.includes(range.days)
        ? DAY_OPTIONS
        : [...DAY_OPTIONS, range.days].sort((a, b) => a - b);

    const submitRange = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const days = String(data.get('days') ?? '');
        router.get(
            '/admin/reports',
            days ? { days } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Reports" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="font-display text-2xl font-extrabold">{t('common.reports')}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Showing the last {range.days} days, from {range.from}.
                        </p>
                    </div>
                    <form onSubmit={submitRange} className="flex items-end gap-2">
                        <Field label="Period" htmlFor="report-days">
                            <select
                                id="report-days"
                                name="days"
                                defaultValue={String(range.days)}
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                                {dayOptions.map((days) => (
                                    <option key={days} value={days}>
                                        Last {days} days
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Button type="submit">{t('common.filter')}</Button>
                    </form>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label={`${t('common.revenue')} in range`}
                        value={number(rangeRevenue)}
                        hint="Paid payments only"
                        icon={ReceiptText}
                        tone="gold"
                    />
                    <StatCard
                        label="Net revenue"
                        value={number(totals.revenue - totals.refunded)}
                        hint={`${number(totals.refunded)} refunded`}
                        icon={ReceiptText}
                        tone="teal"
                    />
                    <StatCard
                        label="New parents in range"
                        value={number(rangeSignups)}
                        icon={Users}
                        tone="sky"
                    />
                    <StatCard
                        label="All orders"
                        value={number(totals.orders)}
                        icon={ReceiptText}
                    />
                    <StatCard label="Parents" value={number(totals.parents)} icon={Users} tone="sky" />
                    <StatCard
                        label={t('common.children')}
                        value={number(totals.children)}
                        icon={Users}
                        tone="sky"
                    />
                    <StatCard
                        label="Active enrolments"
                        value={number(totals.enrollments)}
                        icon={GraduationCap}
                    />
                    <StatCard
                        label="Published content"
                        value={`${number(totals.courses)} / ${number(totals.lessons)}`}
                        hint="Courses / lessons"
                        icon={BookOpen}
                        tone="gold"
                    />
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <h2 className="mb-1 text-base font-bold">{t('common.revenue')} by day</h2>
                        <p className="mb-4 text-xs text-muted-foreground">
                            Height shows the paid amount recorded on each day.
                        </p>
                        <BarChart points={revenueByDay} label={t('common.revenue')} />
                    </section>
                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <h2 className="mb-1 text-base font-bold">Parent signups by day</h2>
                        <p className="mb-4 text-xs text-muted-foreground">
                            Height shows new parent accounts created on each day.
                        </p>
                        <BarChart points={signupsByDay} label="Signups" />
                    </section>
                </div>

                <div className="grid gap-5 xl:grid-cols-3">
                    <section className="rounded-xl border bg-card p-5 shadow-sm xl:col-span-2">
                        <h2 className="mb-4 text-base font-bold">{t('common.progress')} by course</h2>
                        {courseCompletion.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No course progress recorded yet.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[32rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">{t('common.course')}</th>
                                            <th className="py-2 pe-3 text-end font-semibold">Started</th>
                                            <th className="py-2 pe-3 text-end font-semibold">
                                                {t('common.completed')}
                                            </th>
                                            <th className="py-2 font-semibold">{t('common.progress')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {courseCompletion.map((course, index) => (
                                            <tr key={`${course.course ?? 'course'}-${index}`} className="border-b last:border-0">
                                                <td className="py-3 pe-3 font-semibold">
                                                    {course.course ?? 'Untitled course'}
                                                </td>
                                                <td className="py-3 pe-3 text-end">{number(course.started)}</td>
                                                <td className="py-3 pe-3 text-end">{number(course.completed)}</td>
                                                <td className="py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-full min-w-[4rem] rounded-full bg-muted">
                                                            <div
                                                                className="h-full rounded-full bg-teal-500"
                                                                style={{ width: `${course.rate}%` }}
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                        <span className="w-10 text-end text-xs font-bold">
                                                            {course.rate}%
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <h2 className="mb-4 flex items-center gap-2 text-base font-bold">
                            <ChartNoAxesCombined className="size-4 text-teal-600" aria-hidden="true" />
                            Quiz results
                        </h2>
                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between border-b pb-2">
                                <dt className="text-muted-foreground">Graded attempts</dt>
                                <dd className="font-bold">{number(quiz.attempts)}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <dt className="text-muted-foreground">Passed</dt>
                                <dd className="font-bold">{number(quiz.passed)}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <dt className="text-muted-foreground">Pass rate</dt>
                                <dd className="font-bold">{quiz.pass_rate}%</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">Average score</dt>
                                <dd className="font-bold">{quiz.avg_score}</dd>
                            </div>
                        </dl>
                    </section>
                </div>
            </div>
        </>
    );
}
