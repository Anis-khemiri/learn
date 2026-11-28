import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpen, ShoppingBag, Tag, Trash2, UserRound } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type CartItem = {
    id: number;
    product_id: number;
    name: string | null;
    type: string | null;
    price: number;
    currency: string;
    child_id: number | null;
    child_name: string | null;
};

type Totals = {
    subtotal: number;
    discount: number;
    total: number;
    currency: string;
    coupon: { code: string; type: string; value: number } | null;
};

type PageProps = {
    items: CartItem[];
    totals: Totals;
    children: Array<{ id: number; display_name: string }>;
};

export default function Cart({ items, totals }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const couponForm = useForm<{ code: string }>({ code: totals.coupon?.code ?? '' });

    useEffect(() => {
        couponForm.setData('code', totals.coupon?.code ?? '');
    }, [totals.coupon?.code]);

    const applyCoupon = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        couponForm.post('/cart/coupon', { preserveScroll: true });
    };

    const formatMoney = (value: number, currency: string) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);

    return (
        <>
            <Head title={t('cart.title')} />
            <PageHero eyebrow={t('nav.cart')} title={t('cart.title')} subtitle={t('cart.subtitle')} />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="min-w-0">
                    {items.length === 0 ? (
                        <EmptyState
                            title={t('cart.empty')}
                            icon={ShoppingBag}
                            action={
                                <Button asChild>
                                    <Link href="/courses">{t('cart.browse')}</Link>
                                </Button>
                            }
                        />
                    ) : (
                        <ul className="space-y-4">
                            {items.map((item) => (
                                <li key={item.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
                                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                                        <BookOpen className="size-5" aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <h2 className={cn('font-bold leading-relaxed', arabic)}>
                                            {item.name ?? t('common.unknown')}
                                        </h2>
                                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                            {item.type && (
                                                <span className="rounded-full bg-muted px-2 py-0.5 font-semibold">
                                                    {item.type.replaceAll('_', ' ')}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1">
                                                <UserRound className="size-3.5" aria-hidden="true" />
                                                {item.child_name ? (
                                                    <>
                                                        {t('cart.childFor')} <span className={arabic}>{item.child_name}</span>
                                                    </>
                                                ) : (
                                                    t('cart.unassigned')
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-display text-lg font-extrabold text-teal-700 dark:text-teal-300">
                                            {formatMoney(item.price, item.currency)}
                                        </span>
                                        <ConfirmAction
                                            action={`/cart/items/${item.id}`}
                                            message={t('cart.removeConfirm')}
                                        >
                                            <Trash2 className="size-4" aria-hidden="true" />
                                            <span className="sr-only">{t('common.remove')}</span>
                                        </ConfirmAction>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <aside className="h-fit space-y-4 lg:sticky lg:top-24">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-display text-lg font-extrabold">{t('checkout.summary')}</h2>
                        <dl className="mt-4 space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">{t('common.subtotal')}</dt>
                                <dd className="font-semibold">{formatMoney(totals.subtotal, totals.currency)}</dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-muted-foreground">{t('common.discount')}</dt>
                                <dd className="font-semibold text-teal-700 dark:text-teal-300">
                                    −{formatMoney(totals.discount, totals.currency)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 border-t pt-3 text-base font-extrabold">
                                <dt>{t('common.total')}</dt>
                                <dd>{formatMoney(totals.total, totals.currency)}</dd>
                            </div>
                        </dl>
                        {items.length > 0 && (
                            <Button asChild className="mt-6 w-full">
                                <Link href="/checkout">{t('cart.checkout')}</Link>
                            </Button>
                        )}
                    </div>

                    <form onSubmit={applyCoupon} className="space-y-2 rounded-2xl border bg-card p-5">
                        <label htmlFor="coupon-code" className="text-sm font-bold">{t('cart.coupon')}</label>
                        <div className="flex gap-2">
                            <Input
                                id="coupon-code"
                                name="code"
                                value={couponForm.data.code}
                                onChange={(event) => couponForm.setData('code', event.target.value)}
                                placeholder="LMA10"
                                maxLength={40}
                                className="font-mono uppercase"
                            />
                            <Button type="submit" variant="outline" disabled={couponForm.processing}>
                                <Tag className="size-4" aria-hidden="true" />
                                {totals.coupon ? t('common.remove') : t('cart.apply')}
                            </Button>
                        </div>
                        {couponForm.errors.code && (
                            <p role="alert" className="text-xs font-medium text-red-600">{couponForm.errors.code}</p>
                        )}
                    </form>

                    {totals.coupon && (
                        <p className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs font-semibold text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
                            {t('cart.coupon')}: {totals.coupon.code}
                        </p>
                    )}

                    <div className="rounded-2xl border bg-muted/40 p-5 text-xs leading-relaxed text-muted-foreground">
                        <ChildAvatar size="sm" />
                        <p className="mt-3">{t('cart.subtitle')}</p>
                    </div>
                </aside>
            </div>
        </>
    );
}
