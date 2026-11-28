import { Head, Link, router } from '@inertiajs/react';
import { ReceiptText, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/lma/empty-state';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/lma/field';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type OrderRow = {
    id: number;
    number: string;
    customer: string | null;
    email: string | null;
    status: string;
    total: number;
    currency: string;
    placed_at: string | null;
};

type Filters = {
    status: string | null;
    q: string | null;
};

type PageProps = {
    orders: Paginated<OrderRow>;
    filters: Filters;
    statuses: string[];
};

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

const money = (amount: number, currency: string) =>
    new Intl.NumberFormat('en', { style: 'currency', currency }).format(amount);

export default function AdminOrdersIndex({ orders, filters, statuses }: PageProps) {
    const { t } = useI18n();

    const statusLabel = (status: string) =>
        KNOWN_STATUSES.includes(status) ? t(`status.${status}`) : status.replaceAll('_', ' ');

    const submitFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const params: Record<string, string> = {};
        const q = String(data.get('q') ?? '').trim();
        const status = String(data.get('status') ?? '');
        if (q) {
            params.q = q;
        }
        if (status) {
            params.status = status;
        }
        router.get('/admin/orders', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Orders" />
            <div className="space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">{t('common.orders')}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manual payments are verified here before access is granted.
                    </p>
                </div>

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_14rem_auto]"
                >
                    <Field label={t('common.search')} htmlFor="orders-q">
                        <Input
                            id="orders-q"
                            name="q"
                            defaultValue={filters.q ?? ''}
                            placeholder="Order number, customer or email"
                        />
                    </Field>
                    <Field label={t('common.status')} htmlFor="orders-status">
                        <select
                            id="orders-status"
                            name="status"
                            defaultValue={filters.status ?? ''}
                            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                            <option value="">{t('common.all')}</option>
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {statusLabel(status)}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <div className="flex items-end gap-2">
                        <Button type="submit" size="default">
                            <Search className="size-4" aria-hidden="true" />
                            {t('common.filter')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                router.get('/admin/orders', {}, {
                                    preserveState: true,
                                    preserveScroll: true,
                                    replace: true,
                                })
                            }
                        >
                            {t('common.reset')}
                        </Button>
                    </div>
                </form>

                <section className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
                    {orders.data.length === 0 ? (
                        <EmptyState
                            title="No orders found"
                            description="Try a different search or status filter."
                            icon={ReceiptText}
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[46rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">Order</th>
                                        <th className="py-2 pe-3 font-semibold">Customer</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                        <th className="py-2 pe-3 text-end font-semibold">{t('common.total')}</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.date')}</th>
                                        <th className="py-2 text-end font-semibold">{t('common.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.data.map((order) => (
                                        <tr key={order.id} className="border-b last:border-0">
                                            <td className="py-3 pe-3 font-mono text-xs font-bold">
                                                {order.number}
                                            </td>
                                            <td className="py-3 pe-3">
                                                <p className="font-semibold">{order.customer ?? '—'}</p>
                                                <p className="text-xs text-muted-foreground">{order.email ?? '—'}</p>
                                            </td>
                                            <td className="py-3 pe-3">
                                                <StatusBadge
                                                    status={order.status}
                                                    label={statusLabel(order.status)}
                                                />
                                            </td>
                                            <td className="py-3 pe-3 text-end font-semibold">
                                                {money(order.total, order.currency)}
                                            </td>
                                            <td className="py-3 pe-3 text-xs text-muted-foreground">
                                                {order.placed_at ?? '—'}
                                            </td>
                                            <td className="py-3 text-end">
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
                                                >
                                                    {t('common.view')}
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Pagination page={orders} />
                </section>
            </div>
        </>
    );
}
