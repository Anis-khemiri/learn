import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    GraduationCap,
    ReceiptText,
    Users,
    Wallet,
} from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { StatCard } from '@/components/lma/stat-card';
import { StatusBadge } from '@/components/lma/status-badge';
import { useI18n } from '@/lib/i18n';

type Stats = {
    revenue: number;
    refunded: number;
    orders_total: number;
    orders_paid: number;
    parents: number;
    children: number;
    courses_published: number;
    courses_draft: number;
    lessons_published: number;
    enrollments: number;
    completion_rate: number;
};

type RecentOrder = {
    id: number;
    number: string;
    customer: string | null;
    status: string;
    total: number;
    currency: string;
    placed_at: string | null;
};

type RecentParent = {
    id: number;
    name: string;
    email: string;
    joined: string | null;
};

type TopCourse = {
    title: string | null;
    enrollments: number;
};

type PageProps = {
    stats: Stats;
    recentOrders: RecentOrder[];
    recentParents: RecentParent[];
    topCourses: TopCourse[];
    reviewQueue: number;
};

const number = (value: number) => new Intl.NumberFormat('en').format(value);

const KNOWN_STATUSES = [
    'pending',
    'paid',
    'failed',
    'refunded',
    'partially_refunded',
    'cancelled',
    'active',
    'paused',
    'approved',
];

export default function AdminDashboard({
    stats,
    recentOrders,
    recentParents,
    topCourses,
    reviewQueue,
}: PageProps) {
    const { t } = useI18n();

    const statusLabel = (status: string) =>
        KNOWN_STATUSES.includes(status)
            ? t(`status.${status}`)
            : status.replaceAll('_', ' ');

    return (
        <>
            <Head title="Admin dashboard" />
            <div className="space-y-6">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Admin dashboard</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        A clear view of learning, orders and moderation.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label={`${t('common.revenue')} (paid)`}
                        value={number(stats.revenue)}
                        hint={`${number(stats.refunded)} refunded`}
                        icon={Wallet}
                        tone="gold"
                    />
                    <StatCard
                        label={t('common.orders')}
                        value={number(stats.orders_total)}
                        hint={`${number(stats.orders_paid)} paid`}
                        icon={ReceiptText}
                        tone="teal"
                    />
                    <StatCard label="Parents" value={number(stats.parents)} icon={Users} tone="sky" />
                    <StatCard
                        label={t('common.children')}
                        value={number(stats.children)}
                        icon={CheckCircle2}
                        tone="sky"
                    />
                    <StatCard
                        label={`${t('common.courses')} live`}
                        value={number(stats.courses_published)}
                        hint={`${number(stats.courses_draft)} draft`}
                        icon={BookOpen}
                    />
                    <StatCard
                        label={`${t('common.lessons')} live`}
                        value={number(stats.lessons_published)}
                        hint={`${reviewQueue} awaiting review`}
                        icon={ClipboardCheck}
                        tone="gold"
                    />
                    <StatCard
                        label="Active enrollments"
                        value={number(stats.enrollments)}
                        icon={GraduationCap}
                        tone="teal"
                    />
                    <StatCard
                        label={`${t('common.completed')} rate`}
                        value={`${stats.completion_rate}%`}
                        hint="Across started courses"
                        icon={CheckCircle2}
                        tone="sky"
                    />
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-base font-bold">Recent orders</h2>
                            <Link
                                href="/admin/orders"
                                className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                            >
                                {t('common.view')} all
                            </Link>
                        </div>
                        {recentOrders.length === 0 ? (
                            <EmptyState title="No orders yet" icon={ReceiptText} />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[32rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">Order</th>
                                            <th className="py-2 pe-3 font-semibold">Customer</th>
                                            <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                            <th className="py-2 pe-3 text-end font-semibold">{t('common.total')}</th>
                                            <th className="py-2 font-semibold">{t('common.date')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.map((order) => (
                                            <tr key={order.id} className="border-b last:border-0">
                                                <td className="py-2.5 pe-3">
                                                    <Link
                                                        href={`/admin/orders/${order.id}`}
                                                        className="font-bold text-teal-700 hover:underline dark:text-teal-300"
                                                    >
                                                        {order.number}
                                                    </Link>
                                                </td>
                                                <td className="py-2.5 pe-3">{order.customer ?? '—'}</td>
                                                <td className="py-2.5 pe-3">
                                                    <StatusBadge
                                                        status={order.status}
                                                        label={statusLabel(order.status)}
                                                    />
                                                </td>
                                                <td className="py-2.5 pe-3 text-end font-semibold">
                                                    {new Intl.NumberFormat('en', {
                                                        style: 'currency',
                                                        currency: order.currency,
                                                    }).format(order.total)}
                                                </td>
                                                <td className="py-2.5 text-xs text-muted-foreground">
                                                    {order.placed_at ?? '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-base font-bold">New parents</h2>
                            <Link
                                href="/admin/parents"
                                className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                            >
                                {t('common.view')} all
                            </Link>
                        </div>
                        {recentParents.length === 0 ? (
                            <EmptyState title="No parents yet" icon={Users} />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[28rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">{t('common.name')}</th>
                                            <th className="py-2 pe-3 font-semibold">{t('common.email')}</th>
                                            <th className="py-2 font-semibold">Joined</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentParents.map((parent) => (
                                            <tr key={parent.id} className="border-b last:border-0">
                                                <td className="py-2.5 pe-3 font-semibold">{parent.name}</td>
                                                <td className="py-2.5 pe-3 text-muted-foreground">{parent.email}</td>
                                                <td className="py-2.5 text-xs text-muted-foreground">
                                                    {parent.joined ?? '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>

                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <h2 className="mb-4 text-base font-bold">Most enrolled courses</h2>
                    {topCourses.length === 0 ? (
                        <EmptyState title="No enrolments yet" icon={BookOpen} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[28rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">{t('common.course')}</th>
                                        <th className="py-2 text-end font-semibold">Enrolments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topCourses.map((course, index) => (
                                        <tr key={`${course.title ?? 'course'}-${index}`} className="border-b last:border-0">
                                            <td className="py-2.5 pe-3 font-semibold">
                                                {course.title ?? 'Untitled course'}
                                            </td>
                                            <td className="py-2.5 text-end font-bold">
                                                {number(course.enrollments)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
