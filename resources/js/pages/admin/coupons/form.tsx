import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD'];

type CouponEdit = {
    id: number;
    code: string;
    type: string;
    value: number;
    currency: string | null;
    min_order_total: number | null;
    starts_at: string | null;
    expires_at: string | null;
    max_redemptions: number | null;
    max_per_user: number;
    first_purchase_only: boolean;
    is_active: boolean;
};

type PageProps = { coupon: CouponEdit | null };

type FormShape = {
    code: string;
    type: string;
    value: string;
    currency: string;
    min_order_total: string;
    starts_at: string;
    expires_at: string;
    max_redemptions: string;
    max_per_user: string;
    first_purchase_only: boolean;
    is_active: boolean;
};

export default function AdminCouponForm({ coupon }: PageProps) {
    const { t } = useI18n();
    const isEdit = coupon !== null;

    const form = useForm<FormShape>({
        code: coupon?.code ?? '',
        type: coupon?.type ?? 'percentage',
        value: coupon?.value !== undefined ? String(coupon.value) : '',
        currency: coupon?.currency ?? CURRENCIES[0],
        min_order_total:
            coupon?.min_order_total !== null && coupon?.min_order_total !== undefined
                ? String(coupon.min_order_total)
                : '',
        starts_at: coupon?.starts_at ?? '',
        expires_at: coupon?.expires_at ?? '',
        max_redemptions:
            coupon?.max_redemptions !== null && coupon?.max_redemptions !== undefined
                ? String(coupon.max_redemptions)
                : '',
        max_per_user:
            coupon?.max_per_user !== undefined ? String(coupon.max_per_user) : '1',
        first_purchase_only: coupon?.first_purchase_only ?? false,
        is_active: coupon?.is_active ?? true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit && coupon) {
            form.patch(`/admin/coupons/${coupon.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/coupons');
        }
    };

    return (
        <>
            <Head title={isEdit ? 'Edit coupon | Admin' : 'New coupon | Admin'} />

            <div className="space-y-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/admin/coupons">
                            <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                            {t('common.back')}
                        </Link>
                    </Button>
                    <h1 className="mt-1 text-2xl font-bold">
                        {isEdit ? 'Edit coupon' : 'Create coupon'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Codes are stored uppercase. Discounts are verified server-side at checkout.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Discount</CardTitle>
                            <CardDescription>
                                Percentage values are capped at validation rules on the server.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Field label="Code" htmlFor="coupon-code" required error={form.errors.code}>
                                <Input
                                    id="coupon-code"
                                    value={form.data.code}
                                    onChange={(event) => form.setData('code', event.target.value)}
                                    placeholder="SUMMER2026"
                                    className="font-mono uppercase"
                                />
                            </Field>
                            <Field label="Type" htmlFor="coupon-type" required error={form.errors.type}>
                                <select
                                    id="coupon-type"
                                    value={form.data.type}
                                    onChange={(event) => form.setData('type', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="percentage">Percentage</option>
                                    <option value="fixed">Fixed amount</option>
                                </select>
                            </Field>
                            <Field label="Value" htmlFor="coupon-value" required error={form.errors.value}>
                                <Input
                                    id="coupon-value"
                                    type="number"
                                    step="0.01"
                                    min={0.01}
                                    max={99999}
                                    value={form.data.value}
                                    onChange={(event) => form.setData('value', event.target.value)}
                                />
                            </Field>
                            <Field
                                label="Currency"
                                htmlFor="coupon-currency"
                                error={form.errors.currency}
                                hint="Required for fixed discounts; optional for percentages."
                            >
                                <select
                                    id="coupon-currency"
                                    value={form.data.currency}
                                    onChange={(event) => form.setData('currency', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="">—</option>
                                    {CURRENCIES.map((currency) => (
                                        <option key={currency} value={currency}>
                                            {currency}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field
                                label="Minimum order total"
                                htmlFor="coupon-min"
                                error={form.errors.min_order_total}
                            >
                                <Input
                                    id="coupon-min"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    value={form.data.min_order_total}
                                    onChange={(event) =>
                                        form.setData('min_order_total', event.target.value)
                                    }
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <CalendarDays className="size-4" aria-hidden="true" />
                                Validity & limits
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Field label="Starts at" htmlFor="coupon-starts" error={form.errors.starts_at}>
                                <Input
                                    id="coupon-starts"
                                    type="date"
                                    value={form.data.starts_at}
                                    onChange={(event) => form.setData('starts_at', event.target.value)}
                                />
                            </Field>
                            <Field
                                label="Expires at"
                                htmlFor="coupon-expires"
                                error={form.errors.expires_at}
                                hint="Must be on or after the start date."
                            >
                                <Input
                                    id="coupon-expires"
                                    type="date"
                                    value={form.data.expires_at}
                                    onChange={(event) => form.setData('expires_at', event.target.value)}
                                />
                            </Field>
                            <Field
                                label="Maximum redemptions"
                                htmlFor="coupon-max-redemptions"
                                error={form.errors.max_redemptions}
                            >
                                <Input
                                    id="coupon-max-redemptions"
                                    type="number"
                                    min={1}
                                    value={form.data.max_redemptions}
                                    onChange={(event) =>
                                        form.setData('max_redemptions', event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label="Maximum per user"
                                htmlFor="coupon-max-user"
                                required
                                error={form.errors.max_per_user}
                            >
                                <Input
                                    id="coupon-max-user"
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={form.data.max_per_user}
                                    onChange={(event) =>
                                        form.setData('max_per_user', event.target.value)
                                    }
                                />
                            </Field>
                            <div className="flex flex-col justify-end gap-3 md:col-span-2">
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={form.data.first_purchase_only}
                                        onCheckedChange={(checked) =>
                                            form.setData('first_purchase_only', checked === true)
                                        }
                                    />
                                    First purchase only
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={form.data.is_active}
                                        onCheckedChange={(checked) =>
                                            form.setData('is_active', checked === true)
                                        }
                                    />
                                    Active
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                        <Button asChild variant="ghost" type="button">
                            <Link href="/admin/coupons">{t('common.cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
