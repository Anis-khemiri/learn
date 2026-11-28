import { Head, Link } from '@inertiajs/react';
import { ReceiptText } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type Order = {
    id: number;
    number: string;
    status: string;
    total: number;
    currency: string;
    items_count: number;
    placed_at: string | null;
};

type PageProps = {
    orders: Paginated<Order>;
};

export default function OrdersIndex({ orders }: PageProps) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('parent.ordersTitle')} />

            <div className="space-y-6">
                <header>
                    <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                        {t('parent.ordersTitle')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t('parent.ordersSubtitle')}</p>
                </header>

                {orders.data.length === 0 ? (
                    <EmptyState
                        title={t('parent.noOrders')}
                        icon={ReceiptText}
                        action={
                            <Button asChild size="sm">
                                <Link href="/courses">{t('cart.browse')}</Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                                            {t('parent.orderNumber')}
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                                            {t('common.date')}
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                                            {t('common.status')}
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-end font-semibold">
                                            {t('common.total')}
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-end font-semibold">
                                            {t('common.actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {orders.data.map((order) => (
                                        <tr key={order.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3">
                                                <span className="font-bold" dir="ltr">{order.number}</span>
                                                <span className="ms-2 text-xs text-muted-foreground">
                                                    {order.items_count} {t('common.courses')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">{order.placed_at ?? '—'}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={order.status} label={t(`status.${order.status}`)} />
                                            </td>
                                            <td className="px-4 py-3 text-end font-bold tabular-nums">
                                                {order.total.toFixed(2)} {order.currency}
                                            </td>
                                            <td className="px-4 py-3 text-end">
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/parent/orders/${order.id}`}>{t('common.view')}</Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="border-t p-4">
                            <Pagination page={orders} />
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
