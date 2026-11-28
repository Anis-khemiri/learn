import { Head, Link, useForm } from '@inertiajs/react';
import { CreditCard, LockKeyhole, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type SummaryItem = {
    name: string | null;
    price: number;
    child_name: string | null;
};

type Totals = {
    subtotal: number;
    discount: number;
    total: number;
    currency: string;
};

type Bank = {
    bank_name: string;
    account_name: string;
    iban: string;
    swift: string;
};

type PageProps = {
    items: SummaryItem[];
    totals: Totals;
    gateway: { key: string; label: string };
    bank: Bank;
};

type BillingForm = {
    name: string;
    country: string;
    city: string;
    address: string;
    postal_code: string;
    terms: boolean;
};

export default function Checkout({ items, totals, gateway }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const form = useForm<BillingForm>({
        name: '',
        country: '',
        city: '',
        address: '',
        postal_code: '',
        terms: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/checkout', { preserveScroll: true });
    };

    const formatMoney = (value: number) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency: totals.currency }).format(value);

    return (
        <>
            <Head title={t('checkout.title')} />
            <PageHero eyebrow={t('nav.cart')} title={t('checkout.title')} subtitle={t('checkout.subtitle')} />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_340px]">
                <form onSubmit={submit} className="min-w-0 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-xl">{t('checkout.billing')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label={t('common.name')}
                                htmlFor="billing-name"
                                error={form.errors.name}
                                required
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="billing-name"
                                    name="name"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    autoComplete="name"
                                    maxLength={120}
                                    required
                                />
                            </Field>

                            <Field
                                label={t('checkout.country')}
                                htmlFor="billing-country"
                                error={form.errors.country}
                                hint={locale === 'ar' ? 'مثال: EG' : locale === 'fr' ? 'Ex. : EG' : 'Example: EG'}
                                required
                            >
                                <Input
                                    id="billing-country"
                                    name="country"
                                    value={form.data.country}
                                    onChange={(event) => form.setData('country', event.target.value.toUpperCase().slice(0, 2))}
                                    autoComplete="country"
                                    maxLength={2}
                                    minLength={2}
                                    required
                                    className="font-mono uppercase"
                                />
                            </Field>

                            <Field label={t('checkout.city')} htmlFor="billing-city" error={form.errors.city}>
                                <Input
                                    id="billing-city"
                                    name="city"
                                    value={form.data.city}
                                    onChange={(event) => form.setData('city', event.target.value)}
                                    autoComplete="address-level2"
                                    maxLength={80}
                                />
                            </Field>

                            <Field
                                label={t('checkout.address')}
                                htmlFor="billing-address"
                                error={form.errors.address}
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="billing-address"
                                    name="address"
                                    value={form.data.address}
                                    onChange={(event) => form.setData('address', event.target.value)}
                                    autoComplete="street-address"
                                    maxLength={180}
                                />
                            </Field>

                            <Field label={t('checkout.postal')} htmlFor="billing-postal" error={form.errors.postal_code}>
                                <Input
                                    id="billing-postal"
                                    name="postal_code"
                                    value={form.data.postal_code}
                                    onChange={(event) => form.setData('postal_code', event.target.value)}
                                    autoComplete="postal-code"
                                    maxLength={20}
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-xl">{t('checkout.payment')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="flex items-center gap-2 text-sm font-bold">
                                <CreditCard className="size-4 text-teal-600" aria-hidden="true" />
                                {gateway.label}
                            </p>
                            <p className={cn('text-sm leading-loose text-muted-foreground', arabic)}>
                                {t('checkout.manualNote')}
                            </p>
                            <p className="flex items-start gap-2 rounded-xl border border-gold-200 bg-gold-50/70 p-4 text-xs leading-relaxed text-gold-900 dark:border-gold-800 dark:bg-gold-950/30 dark:text-gold-100">
                                <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                {t('pricing.guarantee')}
                            </p>
                        </CardContent>
                    </Card>

                    <div className="space-y-2">
                        <label className="flex items-start gap-3 text-sm">
                            <Checkbox
                                id="checkout-terms"
                                name="terms"
                                checked={form.data.terms}
                                onCheckedChange={(checked) => form.setData('terms', checked === true)}
                                className="mt-0.5"
                            />
                            <span>
                                {t('checkout.terms')}{' '}
                                <Link href="/terms" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">{t('legal.terms')}</Link>
                                {' · '}
                                <Link href="/refunds" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">{t('legal.refunds')}</Link>
                            </span>
                        </label>
                        {form.errors.terms && (
                            <p role="alert" className="ps-7 text-xs font-medium text-red-600">{form.errors.terms}</p>
                        )}
                    </div>

                    <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={form.processing}>
                        <ShieldCheck className="size-4" aria-hidden="true" />
                        {t('checkout.place')}
                    </Button>
                </form>

                <aside className="h-fit lg:sticky lg:top-24">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-xl">{t('checkout.summary')}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <ul className="space-y-3">
                                {items.map((item, index) => (
                                    <li key={`${item.name}-${index}`} className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
                                        <div className="min-w-0">
                                            <p className={cn('text-sm font-semibold', arabic)}>{item.name ?? t('common.unknown')}</p>
                                            {item.child_name && (
                                                <p className={cn('mt-0.5 text-xs text-muted-foreground', arabic)}>
                                                    {t('cart.childFor')} {item.child_name}
                                                </p>
                                            )}
                                        </div>
                                        <span className="shrink-0 text-sm font-bold">{formatMoney(item.price)}</span>
                                    </li>
                                ))}
                            </ul>

                            <dl className="space-y-2 border-t pt-4 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">{t('common.subtotal')}</dt>
                                    <dd className="font-semibold">{formatMoney(totals.subtotal)}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">{t('common.discount')}</dt>
                                    <dd className="font-semibold text-teal-700 dark:text-teal-300">−{formatMoney(totals.discount)}</dd>
                                </div>
                                <div className="flex items-center justify-between border-t pt-3 text-base font-extrabold">
                                    <dt>{t('common.total')}</dt>
                                    <dd>{formatMoney(totals.total)}</dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>

                    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                        {t('checkout.manualNote')}
                    </p>
                </aside>
            </div>
        </>
    );
}
