import { Head, Link, usePage } from '@inertiajs/react';
import { Mail, RotateCcw, ShieldCheck } from 'lucide-react';
import { PageHero } from '@/components/lma/page-hero';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/shared';

type ProvidedSection = {
    title?: string | null;
    body?: string | null;
};

type PageProps = {
    content?: string | null;
    sections?: ProvidedSection[] | null;
    updated_at?: string | null;
};

export default function Refunds({ content = null, sections = null, updated_at = null }: PageProps) {
    const { t, locale } = useI18n();
    const { brand } = usePage<SharedProps>().props;
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const hasProvidedContent = Boolean(content || (sections && sections.length > 0));

    const intro: Record<string, string> = {
        en: 'We use verified manual payments. A refund request is reviewed by our support team against your order and the status of your transfer.',
        ar: 'نستخدم دفعًا يدويًا موثّقًا. تُراجَع طلبات الاسترداد من فريق الدعم وفقًا لطلبك وحالة التحويل.',
        fr: 'Nous utilisons des paiements manuels vérifiés. Toute demande de remboursement est examinée par notre support.',
    };
    const fallback: Record<string, Array<{ title: string; body: string }>> = {
        en: [
            {
                title: 'How to request a refund',
                body: `Email ${brand.support_email} with your order number and the reason for your request. Please include the transfer receipt if the payment was already made.`,
            },
            {
                title: 'Before verification',
                body: 'Access is granted only after payment verification. If your transfer has not yet been verified, contact us and we can cancel the reserved order.',
            },
            {
                title: 'After access is granted',
                body: ' Once a digital course has been opened, refunds are reviewed case by case. We may decline a request when a substantial part of the course has been completed.',
            },
            {
                title: 'Payments not received',
                body: 'If a transfer never reached our account, there is no payment to refund. Check the bank details on your instructions page and email us the receipt if you believe the transfer was sent.',
            },
        ],
        ar: [
            {
                title: 'كيف تطلب استردادًا؟',
                body: `راسلنا على ${brand.support_email} مع رقم الطلب وسبب الطلب، وأرفق إيصال التحويل إن كان الدفع قد تم بالفعل.`,
            },
            {
                title: 'قبل التحقق من الدفع',
                body: 'لا يُفعّل الوصول إلا بعد التحقق من الدفع. إذا لم يُتحقق من تحويلك بعد، تواصل معنا ويمكننا إلغاء الطلب المحجوز.',
            },
            {
                title: 'بعد تفعيل الوصول',
                body: 'بعد فتح كورس رقمي، تُراجَع طلبات الاسترداد حالة بحالة، وقد نرفض الطلب إذا أُنجز جزء كبير من الكورس.',
            },
            {
                title: 'تحويلات لم تصل',
                body: 'إذا لم يصل التحويل إلى حسابنا فلا يوجد مبلغ لاسترداده. راجع بيانات البنك في صفحة التعليمات وأرسل لنا الإيصال إن كنت متأكدًا من الإرسال.',
            },
        ],
        fr: [
            {
                title: 'Comment demander un remboursement',
                body: `Écrivez à ${brand.support_email} avec le numéro de commande et le motif. Joignez le reçu de virement si le paiement a déjà été effectué.`,
            },
            {
                title: 'Avant vérification',
                body: 'L’accès n’est activé qu’après vérification. Si votre virement n’est pas encore vérifié, nous pouvons annuler la commande réservée.',
            },
            {
                title: 'Après activation de l’accès',
                body: 'Après l’ouverture d’un cours numérique, les demandes sont examinées au cas par cas et peuvent être refusées si une grande partie du cours est terminée.',
            },
            {
                title: 'Virements non reçus',
                body: 'Si le virement n’est jamais arrivé, il n’y a rien à rembourser. Vérifiez les coordonnées bancaires et envoyez-nous le reçu.',
            },
        ],
    };
    const displayedFallback = fallback[locale] ?? fallback.en;

    const notices = [
        locale === 'ar'
            ? 'لا ننشر ملفات الأطفال للعامة أبدًا.'
            : locale === 'fr'
              ? 'Les profils d’enfants ne sont jamais publics.'
              : 'We never publish child profiles.',
        locale === 'ar'
            ? 'لا يحتاج الأطفال إلى بريد إلكتروني أو كلمة مرور.'
            : locale === 'fr'
              ? 'Les enfants n’ont ni adresse e-mail ni mot de passe.'
              : 'Children never need an email address or a password.',
        locale === 'ar'
            ? 'لا توجد إعلانات ولا محادثات داخل المنصة.'
            : locale === 'fr'
              ? 'Il n’y a ni publicité ni chat sur la plateforme.'
              : 'There are no ads and no chat rooms on the platform.',
        locale === 'ar'
            ? 'لا يُفعّل الوصول إلا بعد التحقق من الدفع.'
            : locale === 'fr'
              ? 'L’accès n’est activé qu’après vérification du paiement.'
              : 'Access is granted only after payment verification.',
        locale === 'ar'
            ? `لطلب حذف بياناتك، راسلنا على ${brand.support_email}.`
            : locale === 'fr'
              ? `Pour demander la suppression de vos données, écrivez à ${brand.support_email}.`
              : `To request deletion of your data, email ${brand.support_email}.`,
    ];

    return (
        <>
            <Head title={t('legal.refunds')} />
            <PageHero
                eyebrow={t('nav.pricing')}
                title={t('legal.refunds')}
                subtitle={updated_at ? `${t('legal.updated')} ${updated_at}` : t('legal.updated')}
            />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px]">
                <article className="min-w-0 space-y-8">
                    {content && (
                        <section className={cn('whitespace-pre-line leading-loose', arabic)}>{content}</section>
                    )}
                    {sections?.map((section, index) => (
                        <section key={`${section.title}-${index}`}>
                            {section.title && <h2 className={cn('font-display text-xl font-extrabold', arabic)}>{section.title}</h2>}
                            {section.body && <p className={cn('mt-3 leading-loose text-muted-foreground', arabic)}>{section.body}</p>}
                        </section>
                    ))}

                    {!hasProvidedContent && (
                        <>
                            <p className={cn('text-lg leading-loose', arabic)}>{intro[locale] ?? intro.en}</p>
                            {displayedFallback.map((section) => (
                                <section key={section.title}>
                                    <h2 className={cn('font-display text-xl font-extrabold', arabic)}>{section.title}</h2>
                                    <p className={cn('mt-3 leading-loose text-muted-foreground', arabic)}>{section.body}</p>
                                </section>
                            ))}
                        </>
                    )}

                    <section className="rounded-2xl border bg-card p-6">
                        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
                            <ShieldCheck className="size-5 text-teal-600" aria-hidden="true" />
                            {locale === 'ar' ? 'ما يهم معرفته' : locale === 'fr' ? 'À savoir' : 'What matters'}
                        </h2>
                        <ul className="mt-4 space-y-3">
                            {notices.map((notice) => (
                                <li key={notice} className={cn('flex items-start gap-2 text-sm leading-relaxed', arabic)}>
                                    <RotateCcw className="mt-0.5 size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                    <span>{notice}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </article>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border bg-card p-5">
                        <Mail className="size-5 text-teal-600" aria-hidden="true" />
                        <h2 className="mt-3 text-sm font-bold">{t('contact.support')}</h2>
                        <a href={`mailto:${brand.support_email}`} className="mt-1 block break-all text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
                            {brand.support_email}
                        </a>
                    </div>
                    <nav className="space-y-1 rounded-2xl border bg-card p-4 text-sm" aria-label={t('legal.refunds')}>
                        <Link href="/privacy" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.privacy')}</Link>
                        <Link href="/terms" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.terms')}</Link>
                        <Link href="/checkout" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('checkout.title')}</Link>
                    </nav>
                </aside>
            </div>
        </>
    );
}
