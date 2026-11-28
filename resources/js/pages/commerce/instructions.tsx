import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Copy, Landmark, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { PageHero } from '@/components/lma/page-hero';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Order = {
    public_id: string;
    number: string;
    total: number;
    currency: string;
    status: string;
    placed_at: string | null;
};

type Bank = {
    bank_name: string;
    account_name: string;
    iban: string;
    swift: string;
};

type PageProps = {
    order: Order;
    bank: Bank;
    support_email: string;
};

export default function Instructions({ order, bank, support_email }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const [copied, setCopied] = useState(false);
    const statusKey = `status.${order.status}`;
    const translatedStatus = t(statusKey);
    const statusLabel = translatedStatus === statusKey ? order.status.replaceAll('_', ' ') : translatedStatus;

    const formatMoney = (value: number) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency: order.currency }).format(value);

    const copyReference = () => {
        void navigator.clipboard
            .writeText(order.number)
            .then(() => setCopied(true))
            .catch(() => setCopied(false));
    };

    return (
        <>
            <Head title={t('checkout.instructionsTitle')} />
            <PageHero
                eyebrow={t('checkout.payment')}
                title={t('checkout.instructionsTitle')}
                subtitle={t('checkout.instructionsSubtitle')}
            />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="min-w-0 space-y-6">
                    <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                    {t('parent.orderNumber')}
                                </p>
                                <p className="mt-1 break-all font-display text-2xl font-extrabold text-teal-700 dark:text-teal-300 sm:text-3xl">
                                    {order.number}
                                </p>
                            </div>
                            <StatusBadge status={order.status} label={statusLabel} />
                        </div>

                        <dl className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('common.total')}</dt>
                                <dd className="mt-1 font-display text-xl font-extrabold">{formatMoney(order.total)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('common.date')}</dt>
                                <dd className="mt-1 text-sm font-semibold">
                                    {order.placed_at
                                        ? new Intl.DateTimeFormat(locale, {
                                              dateStyle: 'medium',
                                              timeStyle: 'short',
                                          }).format(new Date(order.placed_at.replace(' ', 'T')))
                                        : '—'}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
                            <Landmark className="size-5 text-teal-600" aria-hidden="true" />
                            {t('checkout.bankName')}
                        </h2>
                        <dl className="mt-6 divide-y">
                            <div className="grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('checkout.bankName')}</dt>
                                <dd className={cn('break-words text-sm font-semibold', arabic)}>{bank.bank_name}</dd>
                            </div>
                            <div className="grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('checkout.accountName')}</dt>
                                <dd className={cn('break-words text-sm font-semibold', arabic)}>{bank.account_name}</dd>
                            </div>
                            <div className="grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('checkout.iban')}</dt>
                                <dd className="break-all font-mono text-sm font-semibold">{bank.iban}</dd>
                            </div>
                            <div className="grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('checkout.swift')}</dt>
                                <dd className="break-all font-mono text-sm font-semibold">{bank.swift}</dd>
                            </div>
                            <div className="grid gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                                <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('checkout.reference')}</dt>
                                <dd className="flex flex-wrap items-center gap-2">
                                    <code className="select-all rounded-lg bg-muted px-2 py-1 font-mono text-sm font-bold">{order.number}</code>
                                    <Button type="button" size="sm" variant="ghost" onClick={copyReference}>
                                        <Copy className="size-3.5" aria-hidden="true" />
                                        {copied
                                            ? t('common.confirm')
                                            : locale === 'ar'
                                              ? 'نسخ'
                                              : locale === 'fr'
                                                ? 'Copier'
                                                : 'Copy'}
                                    </Button>
                                </dd>
                            </div>
                        </dl>
                        <p className="mt-4 text-xs text-muted-foreground">{t('checkout.referenceHint')}</p>
                    </section>
                </div>

                <aside className="h-fit space-y-4 lg:sticky lg:top-24">
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-5 text-sm dark:border-teal-800 dark:bg-teal-950/30">
                        <ShieldCheck className="size-5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                        <p className="mt-3 font-bold">{t('checkout.instructionsSubtitle')}</p>
                        <p className={cn('mt-2 text-xs leading-relaxed text-muted-foreground', arabic)}>
                            {t('pricing.guarantee')}
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5">
                        <Mail className="size-5 text-teal-600" aria-hidden="true" />
                        <h2 className="mt-3 text-sm font-bold">{t('contact.support')}</h2>
                        <a href={`mailto:${support_email}`} className="mt-1 block break-all text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
                            {support_email}
                        </a>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                            {t('checkout.sentProof', { email: support_email })}
                        </p>
                    </div>

                    <Button asChild variant="outline" className="w-full">
                        <Link href="/parent/orders">
                            {t('checkout.viewOrder')}
                            <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                        </Link>
                    </Button>
                </aside>
            </div>
        </>
    );
}
