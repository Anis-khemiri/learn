import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Award, Banknote, CircleCheck, Clock3, ReceiptText } from 'lucide-react';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type OrderItem = {
    name: string | null;
    quantity: number;
    unit_price: number;
    total: number;
};

type Payment = {
    provider: string;
    status: string;
    amount: number;
    paid_at: string | null;
};

type Certificate = {
    id: number;
    serial_number: string;
};

type Order = {
    id: number;
    /** Not returned by every payload; used for the signed instructions URL when available. */
    public_id?: string;
    number: string;
    status: string;
    subtotal: number;
    discount_total: number;
    total: number;
    currency: string;
    placed_at: string | null;
    paid_at: string | null;
    items: OrderItem[];
    payments: Payment[];
    certificates?: Certificate[];
};

type PageProps = {
    order: Order;
};

export default function OrderShow({ order }: PageProps) {
    const { t, locale } = useI18n();
    const isPending = order.status === 'pending' || order.status === 'processing';
    const instructionsHref = `/checkout/${order.public_id ?? order.id}/instructions`;
    const label = (ar: string, en: string) => (locale === 'ar' ? ar : en);

    return (
        <>
            <Head title={`${t('parent.orderNumber')} ${order.number}`} />

            <div className="mx-auto max-w-4xl space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <Button asChild variant="ghost" size="sm" className="mb-2">
                            <Link href="/parent/orders">
                                <ArrowLeft className="size-4 rtl-flip" />
                                {t('common.back')}
                            </Link>
                        </Button>
                        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                            {t('parent.orderNumber')} <span dir="ltr">{order.number}</span>
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <StatusBadge status={order.status} label={t(`status.${order.status}`)} />
                            {order.placed_at && <span>{order.placed_at}</span>}
                            {order.paid_at && (
                                <span className="inline-flex items-center gap-1 text-teal-700">
                                    <CircleCheck className="size-4" />
                                    {order.paid_at}
                                </span>
                            )}
                        </div>
                    </div>
                    {isPending && (
                        <Button asChild>
                            <Link href={instructionsHref}>
                                <Banknote className="size-4" />
                                {label('تعليمات الدفع', 'Payment instructions')}
                            </Link>
                        </Button>
                    )}
                </header>

                {isPending && (
                    <p className="flex items-start gap-2 rounded-xl border border-gold-200 bg-gold-50 p-4 text-sm text-gold-900 dark:border-gold-800 dark:bg-gold-950/40 dark:text-gold-100">
                        <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {t('checkout.instructionsSubtitle')}
                    </p>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs text-muted-foreground">{t('common.subtotal')}</p>
                        <p className="mt-1 font-bold tabular-nums">{order.subtotal.toFixed(2)} {order.currency}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs text-muted-foreground">{t('common.discount')}</p>
                        <p className="mt-1 font-bold tabular-nums">−{order.discount_total.toFixed(2)} {order.currency}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-xs text-muted-foreground">{t('common.total')}</p>
                        <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                            {order.total.toFixed(2)} {order.currency}
                        </p>
                    </div>
                </div>

                <section aria-labelledby="items-heading" className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                    <h2 id="items-heading" className="border-b px-5 py-4 text-base font-bold">
                        {label('المنتجات', 'Items')}
                    </h2>
                    {order.items.length === 0 ? (
                        <p className="p-5 text-sm text-muted-foreground">{t('common.empty')}</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[480px] text-sm">
                                <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th scope="col" className="px-5 py-2.5 text-start">{t('common.name')}</th>
                                        <th scope="col" className="px-5 py-2.5 text-end">{label('الكمية', 'Qty')}</th>
                                        <th scope="col" className="px-5 py-2.5 text-end">{t('common.price')}</th>
                                        <th scope="col" className="px-5 py-2.5 text-end">{t('common.total')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {order.items.map((item, index) => (
                                        <tr key={`${item.name ?? 'item'}-${index}`}>
                                            <td className="px-5 py-3 font-semibold">{item.name ?? t('common.unknown')}</td>
                                            <td className="px-5 py-3 text-end tabular-nums">{item.quantity}</td>
                                            <td className="px-5 py-3 text-end tabular-nums">
                                                {item.unit_price.toFixed(2)} {order.currency}
                                            </td>
                                            <td className="px-5 py-3 text-end font-bold tabular-nums">
                                                {item.total.toFixed(2)} {order.currency}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section aria-labelledby="payments-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 id="payments-heading" className="mb-3 text-base font-bold">
                        {label('المدفوعات', 'Payments')}
                    </h2>
                    {order.payments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{t('common.empty')}</p>
                    ) : (
                        <ul className="divide-y">
                            {order.payments.map((payment, index) => (
                                <li key={`${payment.provider}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <ReceiptText className="size-4 text-muted-foreground" aria-hidden="true" />
                                        <span className="font-semibold">{payment.provider}</span>
                                        <StatusBadge status={payment.status} label={t(`status.${payment.status}`)} />
                                    </div>
                                    <span className="text-sm tabular-nums">
                                        {payment.amount.toFixed(2)} {order.currency}
                                        {payment.paid_at && (
                                            <span className="ms-2 text-xs text-muted-foreground">{payment.paid_at}</span>
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {order.certificates && order.certificates.length > 0 && (
                    <section aria-labelledby="certificates-heading" className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 id="certificates-heading" className="mb-3 text-base font-bold">
                            {t('common.certificates')}
                        </h2>
                        <ul className="flex flex-wrap gap-2">
                            {order.certificates.map((certificate) => (
                                <li key={certificate.id}>
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/parent/certificates/${certificate.id}/download`}>
                                            <Award className="size-4" />
                                            <span dir="ltr">{certificate.serial_number}</span>
                                            <span className="sr-only">{t('common.download')}</span>
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}
