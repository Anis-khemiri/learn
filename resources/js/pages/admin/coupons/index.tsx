import { Head, Link } from '@inertiajs/react';
import { Plus, Tags } from 'lucide-react';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { ProgressBar } from '@/components/lma/progress-bar';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n';

type CouponRow = {
    id: number;
    code: string;
    type: string;
    value: number;
    currency: string | null;
    min_order_total: number | null;
    starts_at: string | null;
    expires_at: string | null;
    max_redemptions: number | null;
    redemptions_count: number;
    max_per_user: number;
    first_purchase_only: boolean;
    is_active: boolean;
};

type PageProps = { coupons: CouponRow[] };

export default function AdminCouponsIndex({ coupons }: PageProps) {
    const { t } = useI18n();

    const formatValue = (coupon: CouponRow) =>
        coupon.type === 'percentage'
            ? `${coupon.value}%`
            : `${coupon.currency ?? ''} ${coupon.value}`;

    return (
        <>
            <Head title="Coupons | Admin" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">Coupons</h1>
                        <p className="text-sm text-muted-foreground">
                            Discounts, redemption limits and validity windows.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/coupons/create">
                            <Plus className="size-4" aria-hidden="true" />
                            {t('common.create')} coupon
                        </Link>
                    </Button>
                </div>

                {coupons.length === 0 ? (
                    <EmptyState
                        icon={Tags}
                        title="No coupons yet"
                        description="Create a coupon to offer a percentage or fixed discount."
                    />
                ) : (
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[56rem] text-sm">
                                <thead className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 text-start font-semibold">Code</th>
                                        <th className="px-4 py-3 text-start font-semibold">Value</th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            Min order
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">Validity</th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            Redemptions
                                        </th>
                                        <th className="px-4 py-3 text-start font-semibold">
                                            {t('common.status')}
                                        </th>
                                        <th className="px-4 py-3 text-end font-semibold">
                                            {t('common.actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {coupons.map((coupon) => (
                                        <tr key={coupon.id} className="hover:bg-muted/40">
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-1">
                                                    <Link
                                                        href={`/admin/coupons/${coupon.id}/edit`}
                                                        className="font-mono font-bold hover:underline"
                                                    >
                                                        {coupon.code}
                                                    </Link>
                                                    <span className="flex flex-wrap gap-1 text-[10px] text-muted-foreground">
                                                        <span className="rounded bg-muted px-1.5 py-0.5 capitalize">
                                                            {coupon.type.replaceAll('_', ' ')}
                                                        </span>
                                                        {coupon.first_purchase_only && (
                                                            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-800 dark:bg-sky-900 dark:text-sky-100">
                                                                First purchase only
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 font-semibold tabular-nums">
                                                {formatValue(coupon)}
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">
                                                {coupon.min_order_total !== null
                                                    ? `${coupon.currency ?? ''} ${coupon.min_order_total}`
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {coupon.starts_at ?? '—'} → {coupon.expires_at ?? '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="w-28 space-y-1">
                                                    <p className="text-xs tabular-nums">
                                                        {coupon.redemptions_count}
                                                        {coupon.max_redemptions !== null
                                                            ? ` / ${coupon.max_redemptions}`
                                                            : ' / ∞'}
                                                    </p>
                                                    {coupon.max_redemptions !== null && (
                                                        <ProgressBar
                                                            value={Math.min(
                                                                100,
                                                                (coupon.redemptions_count /
                                                                    coupon.max_redemptions) *
                                                                    100,
                                                            )}
                                                            tone="gold"
                                                            className="h-1.5"
                                                        />
                                                    )}
                                                    <p className="text-[10px] text-muted-foreground">
                                                        Max {coupon.max_per_user}/user
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    status={coupon.is_active ? 'active' : 'archived'}
                                                    label={coupon.is_active ? 'Active' : 'Inactive'}
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={`/admin/coupons/${coupon.id}/edit`}>
                                                            {t('common.edit')}
                                                        </Link>
                                                    </Button>
                                                    <ConfirmAction
                                                        action={`/admin/coupons/${coupon.id}`}
                                                        message="Deactivate and delete this coupon?"
                                                    >
                                                        {t('common.delete')}
                                                    </ConfirmAction>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
        </>
    );
}
