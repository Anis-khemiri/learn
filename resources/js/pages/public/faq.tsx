import { Head, Link } from '@inertiajs/react';
import { ChevronDown, HelpCircle, MessageCircleQuestion } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type FaqItem = {
    question: string | null;
    answer: string | null;
};

type PageProps = {
    faqs: Record<string, FaqItem[]>;
};

export default function Faq({ faqs }: PageProps) {
    const { t, locale } = useI18n();
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const groups = Object.entries(faqs ?? {}).filter(([, items]) => items.length > 0);

    const categoryLabel = (key: string) => {
        const labels: Record<string, string> = {
            general: locale === 'ar' ? 'عام' : locale === 'fr' ? 'Général' : 'General',
            payments: locale === 'ar' ? 'الدفع' : locale === 'fr' ? 'Paiements' : 'Payments',
            payment: locale === 'ar' ? 'الدفع' : locale === 'fr' ? 'Paiements' : 'Payments',
            access: locale === 'ar' ? 'الوصول' : locale === 'fr' ? 'Accès' : 'Access',
            content: locale === 'ar' ? 'المحتوى' : locale === 'fr' ? 'Contenu' : 'Content',
            safety: locale === 'ar' ? 'السلامة' : locale === 'fr' ? 'Sécurité' : 'Safety',
            certificates: locale === 'ar' ? 'الشهادات' : locale === 'fr' ? 'Certificats' : 'Certificates',
        };

        return labels[key.toLowerCase()] ?? key.replaceAll('_', ' ');
    };

    return (
        <>
            <Head title={t('faq.title')} />
            <PageHero eyebrow={t('nav.faq')} title={t('faq.title')} subtitle={t('faq.subtitle')} />

            <div className="lma-container py-12 sm:py-16">
                {groups.length === 0 ? (
                    <EmptyState
                        title={t('common.empty')}
                        icon={MessageCircleQuestion}
                        action={
                            <Button asChild variant="outline">
                                <Link href="/contact">{t('nav.contact')}</Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
                        <nav className="space-y-1 lg:sticky lg:top-24 lg:self-start" aria-label={t('faq.title')}>
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                {t('common.filter')}
                            </p>
                            {groups.map(([key]) => (
                                <a
                                    key={key}
                                    href={`#faq-${key}`}
                                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                    {categoryLabel(key)}
                                </a>
                            ))}
                        </nav>

                        <div className="space-y-10">
                            {groups.map(([key, items]) => (
                                <section key={key} id={`faq-${key}`} className="scroll-mt-24">
                                    <div className="flex items-center gap-2">
                                        <HelpCircle className="size-5 text-teal-600" aria-hidden="true" />
                                        <h2 className="font-display text-2xl font-extrabold">{categoryLabel(key)}</h2>
                                    </div>
                                    <div className="mt-5 space-y-3">
                                        {items.map((item, index) => (
                                            <details
                                                key={`${item.question}-${index}`}
                                                className="group overflow-hidden rounded-xl border bg-card shadow-sm"
                                            >
                                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-sm font-bold marker:hidden sm:p-5">
                                                    <span className={arabic}>{item.question ?? t('common.unknown')}</span>
                                                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                                                </summary>
                                                <div className="border-t bg-muted/20 px-4 py-4 sm:px-5">
                                                    <p className={cn('text-sm leading-loose text-muted-foreground', arabic)}>
                                                        {item.answer ?? t('common.unknown')}
                                                    </p>
                                                </div>
                                            </details>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-12 rounded-2xl border bg-card p-6 text-center">
                    <p className="text-sm font-bold">{locale === 'ar' ? 'لم تجد إجابتك؟' : locale === 'fr' ? 'Vous ne trouvez pas votre réponse ?' : 'Still have a question?'}</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/contact">{t('nav.contact')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
