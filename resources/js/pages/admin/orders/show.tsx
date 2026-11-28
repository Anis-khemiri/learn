import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

type OrderItem = {
    id: number;
    name: string;
    course_id: number | null;
    quantity: number;
    unit_price: number;
    total: number;
    child_ids: number[];
};

type Payment = {
    id: number;
    provider: string;
    status: string;
    amount: number;
    method: string | null;
    paid_at: string | null;
};

type Refund = {
    id: number;
    amount: number;
    reason: string | null;
    status: string;
    created_at: string | null;
};

type Order = {
    id: number;
    number: string;
    status: string;
    customer: string | null;
    email: string | null;
    billing: Record<string, unknown> | null;
    subtotal: number;
    discount_total: number;
    total: number;
    refunded_total: number;
    currency: string;
    coupon: string | null;
    notes: string | null;
    placed_at: string | null;
    paid_at: string | null;
    items: OrderItem[];
    payments: Payment[];
    refunds: Refund[];
};

type Bank = {
    bank_name?: string;
    account_name?: string;
    iban?: string;
    swift?: string;
};

type PageProps = {
    order: Order;
    bank: Bank;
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

export default function AdminOrderShow({ order, bank }: PageProps) {
    const { t } = useI18n();

    const statusLabel = (status: string) =>
        KNOWN_STATUSES.includes(status) ? t(`status.${status}`) : status.replaceAll('_', ' ');

    const paidPayments = order.payments.filter((payment) => payment.status === 'paid');
    const canMarkPaid = paidPayments.length === 0;
    const canRefund = paidPayments.length > 0;

    const paidForm = useForm({
        amount: order.total.toFixed(2),
        currency: order.currency,
        method: 'bank_transfer',
        reference: '',
        note: '',
    });

    const refundForm = useForm({
        amount: Math.max(0, order.total - order.refunded_total).toFixed(2),
        reason: '',
    });

    const submitPaid = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (
            !window.confirm(
                'Record this transfer as verified? Course access will be granted immediately.',
            )
        ) {
            return;
        }
        paidForm.post(`/admin/orders/${order.id}/mark-paid`, {
            preserveScroll: true,
            onSuccess: () => paidForm.reset(),
        });
    };

    const submitRefund = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!window.confirm('Record this refund? The order status will be updated.')) {
            return;
        }
        refundForm.post(`/admin/orders/${order.id}/refund`, {
            preserveScroll: true,
            onSuccess: () => refundForm.reset(),
        });
    };

    return (
        <>
            <Head title={`Order ${order.number}`} />
            <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Link
                            href="/admin/orders"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                        >
                            <ArrowLeft className="size-3.5 rtl-flip" aria-hidden="true" />
                            {t('common.back')} to orders
                        </Link>
                        <h1 className="mt-2 font-display text-2xl font-extrabold">
                            Order {order.number}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Placed {order.placed_at ?? '—'} by {order.customer ?? '—'} ({order.email ?? '—'})
                        </p>
                    </div>
                    <StatusBadge status={order.status} label={statusLabel(order.status)} />
                </div>

                <div className="grid gap-5 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Order summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm text-muted-foreground">{t('common.subtotal')}</dt>
                                    <dd className="text-sm font-semibold">
                                        {money(order.subtotal, order.currency)}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm text-muted-foreground">{t('common.discount')}</dt>
                                    <dd className="text-sm font-semibold">
                                        -{money(order.discount_total, order.currency)}
                                        {order.coupon ? ` (${order.coupon})` : ''}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm font-bold">{t('common.total')}</dt>
                                    <dd className="text-sm font-extrabold">
                                        {money(order.total, order.currency)}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm text-muted-foreground">Refunded</dt>
                                    <dd className="text-sm font-semibold">
                                        {money(order.refunded_total, order.currency)}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm text-muted-foreground">Paid at</dt>
                                    <dd className="text-sm font-semibold">{order.paid_at ?? '—'}</dd>
                                </div>
                                <div className="flex justify-between gap-3 border-b py-1">
                                    <dt className="text-sm text-muted-foreground">{t('common.status')}</dt>
                                    <dd className="text-sm font-semibold">{statusLabel(order.status)}</dd>
                                </div>
                            </dl>
                            {order.notes && (
                                <p className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
                                    <span className="font-semibold">Notes: </span>
                                    {order.notes}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Billing details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {Object.entries(order.billing ?? {}).length === 0 ? (
                                <p className="text-sm text-muted-foreground">No billing details recorded.</p>
                            ) : (
                                <dl className="space-y-2 text-sm">
                                    {Object.entries(order.billing ?? {}).map(([key, value]) => (
                                        <div key={key} className="flex justify-between gap-3 border-b pb-2">
                                            <dt className="capitalize text-muted-foreground">
                                                {key.replaceAll('_', ' ')}
                                            </dt>
                                            <dd className="max-w-[60%] break-words text-end font-semibold">
                                                {typeof value === 'object' && value !== null
                                                    ? JSON.stringify(value)
                                                    : String(value ?? '—')}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[38rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">{t('common.name')}</th>
                                        <th className="py-2 pe-3 text-end font-semibold">Qty</th>
                                        <th className="py-2 pe-3 text-end font-semibold">{t('common.price')}</th>
                                        <th className="py-2 pe-3 text-end font-semibold">{t('common.total')}</th>
                                        <th className="py-2 font-semibold">Child IDs</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map((item) => (
                                        <tr key={item.id} className="border-b last:border-0">
                                            <td className="py-2.5 pe-3 font-semibold">{item.name}</td>
                                            <td className="py-2.5 pe-3 text-end">{item.quantity}</td>
                                            <td className="py-2.5 pe-3 text-end">
                                                {money(item.unit_price, order.currency)}
                                            </td>
                                            <td className="py-2.5 pe-3 text-end font-semibold">
                                                {money(item.total, order.currency)}
                                            </td>
                                            <td className="py-2.5 text-xs text-muted-foreground">
                                                {item.child_ids.length > 0 ? item.child_ids.join(', ') : '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-5 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Payments</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[28rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">Provider</th>
                                            <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                            <th className="py-2 pe-3 text-end font-semibold">Amount</th>
                                            <th className="py-2 font-semibold">Method</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.payments.map((payment) => (
                                            <tr key={payment.id} className="border-b last:border-0">
                                                <td className="py-2.5 pe-3 font-semibold">{payment.provider}</td>
                                                <td className="py-2.5 pe-3">
                                                    <StatusBadge
                                                        status={payment.status}
                                                        label={statusLabel(payment.status)}
                                                    />
                                                </td>
                                                <td className="py-2.5 pe-3 text-end">
                                                    {money(payment.amount, order.currency)}
                                                </td>
                                                <td className="py-2.5 text-xs text-muted-foreground">
                                                    {payment.method ?? '—'}
                                                    {payment.paid_at ? ` · ${payment.paid_at}` : ''}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {order.payments.length === 0 && (
                                <p className="text-sm text-muted-foreground">No payments recorded.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Refunds</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[26rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">Amount</th>
                                            <th className="py-2 pe-3 font-semibold">Reason</th>
                                            <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                            <th className="py-2 font-semibold">{t('common.date')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.refunds.map((refund) => (
                                            <tr key={refund.id} className="border-b last:border-0">
                                                <td className="py-2.5 pe-3 font-semibold">
                                                    {money(refund.amount, order.currency)}
                                                </td>
                                                <td className="py-2.5 pe-3 text-xs">{refund.reason ?? '—'}</td>
                                                <td className="py-2.5 pe-3">
                                                    <StatusBadge
                                                        status={refund.status}
                                                        label={statusLabel(refund.status)}
                                                    />
                                                </td>
                                                <td className="py-2.5 text-xs text-muted-foreground">
                                                    {refund.created_at ?? '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {order.refunds.length === 0 && (
                                <p className="text-sm text-muted-foreground">No refunds recorded.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Payment verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <p className="rounded-lg border border-gold-200 bg-gold-50 p-3 text-sm text-gold-900 dark:border-gold-800 dark:bg-gold-950/40 dark:text-gold-100">
                            Manual transfers are verified by our team. Nothing is marked as paid
                            until you submit the verified transfer below.
                        </p>

                        <div className="grid gap-5 lg:grid-cols-2">
                            <div className="space-y-3">
                                <h3 className="flex items-center gap-2 text-sm font-bold">
                                    <CheckCircle2 className="size-4 text-teal-600" aria-hidden="true" />
                                    Mark payment as paid
                                </h3>
                                {canMarkPaid ? (
                                    <form onSubmit={submitPaid} className="space-y-3">
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <Field label="Amount" htmlFor="mark-paid-amount" required error={paidForm.errors.amount}>
                                                <Input
                                                    id="mark-paid-amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={paidForm.data.amount}
                                                    onChange={(event) =>
                                                        paidForm.setData('amount', event.target.value)
                                                    }
                                                />
                                            </Field>
                                            <Field label="Currency" htmlFor="mark-paid-currency" required error={paidForm.errors.currency}>
                                                <Input
                                                    id="mark-paid-currency"
                                                    maxLength={3}
                                                    value={paidForm.data.currency}
                                                    onChange={(event) =>
                                                        paidForm.setData('currency', event.target.value.toUpperCase())
                                                    }
                                                />
                                            </Field>
                                        </div>
                                        <Field label="Method" htmlFor="mark-paid-method" required error={paidForm.errors.method} hint="e.g. bank_transfer">
                                            <Input
                                                id="mark-paid-method"
                                                maxLength={40}
                                                value={paidForm.data.method}
                                                onChange={(event) =>
                                                    paidForm.setData('method', event.target.value)
                                                }
                                            />
                                        </Field>
                                        <Field label="Transfer reference" htmlFor="mark-paid-reference" error={paidForm.errors.reference}>
                                            <Input
                                                id="mark-paid-reference"
                                                maxLength={120}
                                                value={paidForm.data.reference}
                                                onChange={(event) =>
                                                    paidForm.setData('reference', event.target.value)
                                                }
                                            />
                                        </Field>
                                        <Field label="Verification note" htmlFor="mark-paid-note" error={paidForm.errors.note}>
                                            <textarea
                                                id="mark-paid-note"
                                                maxLength={1000}
                                                rows={3}
                                                value={paidForm.data.note}
                                                onChange={(event) =>
                                                    paidForm.setData('note', event.target.value)
                                                }
                                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            />
                                        </Field>
                                        <Button type="submit" disabled={paidForm.processing}>
                                            {paidForm.processing ? t('common.saving') : 'Mark payment as paid'}
                                        </Button>
                                    </form>
                                ) : (
                                    <p className="rounded-lg bg-teal-50 p-3 text-sm font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-100">
                                        Payment already verified. No further confirmation is needed.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-3">
                                <h3 className="flex items-center gap-2 text-sm font-bold">
                                    <RotateCcw className="size-4 text-rose-600" aria-hidden="true" />
                                    Record a refund
                                </h3>
                                {canRefund ? (
                                    <form onSubmit={submitRefund} className="space-y-3">
                                        <Field label="Refund amount" htmlFor="refund-amount" required error={refundForm.errors.amount}>
                                            <Input
                                                id="refund-amount"
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                value={refundForm.data.amount}
                                                onChange={(event) =>
                                                    refundForm.setData('amount', event.target.value)
                                                }
                                            />
                                        </Field>
                                        <Field label="Reason" htmlFor="refund-reason" required error={refundForm.errors.reason}>
                                            <textarea
                                                id="refund-reason"
                                                maxLength={1000}
                                                rows={3}
                                                value={refundForm.data.reason}
                                                onChange={(event) =>
                                                    refundForm.setData('reason', event.target.value)
                                                }
                                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            />
                                        </Field>
                                        <Button type="submit" variant="destructive" disabled={refundForm.processing}>
                                            {refundForm.processing ? t('common.saving') : 'Mark as refunded'}
                                        </Button>
                                    </form>
                                ) : (
                                    <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                                        No captured payment is available to refund.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="border-t pt-4 text-xs text-muted-foreground">
                            <p className="font-bold">Bank details shown to the customer</p>
                            <p>{bank.bank_name ?? '—'} · {bank.account_name ?? '—'}</p>
                            <p>IBAN: {bank.iban ?? '—'} · SWIFT: {bank.swift ?? '—'}</p>
                            <p>Use the order number as the payment reference.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
