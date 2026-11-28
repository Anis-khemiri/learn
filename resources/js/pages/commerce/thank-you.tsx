import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Clock3, PartyPopper } from 'lucide-react';
import { PageHero } from '@/components/lma/page-hero';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Order = {
    number: string;
    status: string;
    total: number;
    currency: string;
};

type PageProps = {
    order: Order;
};

export default function ThankYou({ order }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const statusKey = `status.${order.status}`;
    const translatedStatus = t(statusKey);
    const statusLabel = translatedStatus === statusKey ? order.status.replaceAll('_', ' ') : translatedStatus;

    const formatMoney = (value: number) =>
        new Intl.NumberFormat(locale, { style: 'currency', currency: order.currency }).format(value);

    return (
        <>
            <Head title={t('checkout.thankYou')} />
            <PageHero eyebrow={t('checkout.title')} title={t('checkout.thankYou')} subtitle={t('checkout.thankYouBody')} />

            <div className="lma-container py-12 sm:py-16">
                <section className="mx-auto max-w-2xl overflow-hidden rounded-3xl border bg-card text-center shadow-sm">
                    <div className="bg-gradient-to-br from-teal-600 to-emerald-700 px-6 py-10 text-white">
                        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/15">
                            <PartyPopper className="size-8" aria-hidden="true" />
                        </span>
                        <h2 className="mt-5 font-display text-2xl font-extrabold sm:text-3xl">{t('checkout.thankYou')}</h2>
                        <p className="mt-3 text-sm leading-relaxed text-teal-50/90">{t('checkout.thankYouBody')}</p>
                    </div>

                    <div className="p-6 sm:p-8">
                        <dl className="grid gap-5 text-start sm:grid-cols-3">
                            <div>
                                <dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                    {t('parent.orderNumber')}
                                </dt>
                                <dd className="mt-1 break-all font-mono text-sm font-bold">{order.number}</dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                    {t('common.status')}
                                </dt>
                                <dd className="mt-1"><StatusBadge status={order.status} label={statusLabel} /></dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                    {t('common.total')}
                                </dt>
                                <dd className="mt-1 font-display text-lg font-extrabold text-teal-700 dark:text-teal-300">
                                    {formatMoney(order.total)}
                                </dd>
                            </div>
                        </dl>

                        <p className={cn('mt-6 flex items-start justify-start gap-2 border-t pt-6 text-start text-xs leading-relaxed text-muted-foreground', arabic)}>
                            <Clock3 className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                            {t('pricing.guarantee')}
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Button asChild>
                                <Link href="/parent/orders">
                                    {t('checkout.viewOrder')}
                                    <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/courses">{t('nav.courses')}</Link>
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
