import { Head, Link, useForm } from '@inertiajs/react';
import { Check, ShieldCheck, Sparkles, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Product = {
    id: number;
    slug: string;
    type: string;
    name: string | null;
    description: string | null;
    features: string[];
    price: number;
    currency: string;
    formatted: string;
    compare_at: string | null;
    seat_limit: number | null;
    courses: string[];
};

type PageProps = {
    products: Product[];
};

export default function Pricing({ products }: PageProps) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('pricing.title')} />
            <PageHero eyebrow={t('nav.pricing')} title={t('pricing.title')} subtitle={t('pricing.subtitle')} />

            <div className="lma-container py-12 sm:py-16">
                {products.length === 0 ? (
                    <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                        {t('common.empty')}
                    </p>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {products.map((product, index) => (
                            <PlanCard key={product.id} product={product} popular={index === 1 && products.length > 2} />
                        ))}
                    </div>
                )}

                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
                    <div>
                        <p className="text-sm font-bold">{t('pricing.contact')}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                            {t('pricing.guarantee')}
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link href="/contact">{t('pricing.contactCta')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}

function PlanCard({ product, popular }: { product: Product; popular: boolean }) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const cart = useForm<{ product_id: number }>({ product_id: product.id });

    const addToCart = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        cart.post('/cart/items', { preserveScroll: true });
    };

    return (
        <Card
            className={cn(
                'relative flex h-full flex-col overflow-hidden',
                popular ? 'border-teal-500 shadow-lg ring-1 ring-teal-500/30' : 'shadow-sm',
            )}
        >
            {popular && (
                <span className="absolute top-4 end-4 inline-flex items-center gap-1 rounded-full bg-gold-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-gold-950">
                    <Sparkles className="size-3" aria-hidden="true" />
                    {t('pricing.popular')}
                </span>
            )}
            <CardHeader className="pb-4">
                <p className="pe-20 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                    {product.type.replaceAll('_', ' ')}
                </p>
                <h2 className={cn('font-display text-2xl font-extrabold', arabic)}>
                    {product.name ?? t('common.unknown')}
                </h2>
                {product.description && (
                    <p className={cn('mt-2 text-sm leading-relaxed text-muted-foreground', arabic)}>
                        {product.description}
                    </p>
                )}
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-5">
                <div className="flex items-end gap-2">
                    <span className="font-display text-4xl font-black text-teal-700 dark:text-teal-300">
                        {product.formatted}
                    </span>
                    {product.compare_at && (
                        <span className="pb-1 text-sm text-muted-foreground line-through">{product.compare_at}</span>
                    )}
                </div>

                {product.seat_limit && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Users className="size-3.5" aria-hidden="true" />
                        {product.seat_limit} {locale === 'ar' ? 'مقاعد' : locale === 'fr' ? 'places' : 'seats'}
                    </p>
                )}

                {product.features.length > 0 && (
                    <ul className="space-y-2">
                        {product.features.map((feature, index) => (
                            <li key={`${feature}-${index}`} className={cn('flex items-start gap-2 text-sm', arabic)}>
                                <Check className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                )}

                {product.courses.length > 0 && (
                    <div className="rounded-xl bg-muted/50 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                            {t('common.courses')}
                        </p>
                        <ul className="mt-2 space-y-1">
                            {product.courses.map((course, index) => (
                                <li key={`${course}-${index}`} className={cn('text-xs leading-relaxed', arabic)}>
                                    • {course}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <form onSubmit={addToCart} className="mt-auto space-y-2 pt-2">
                    <input type="hidden" name="product_id" value={cart.data.product_id} />
                    <Button type="submit" className="w-full" disabled={cart.processing}>
                        {t('pricing.choose')}
                    </Button>
                    {cart.errors.product_id && (
                        <p role="alert" className="text-xs font-medium text-red-600">
                            {cart.errors.product_id}
                        </p>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}
