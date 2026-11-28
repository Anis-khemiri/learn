import { Head, Link, usePage } from '@inertiajs/react';
import { LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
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

export default function Privacy({ content = null, sections = null, updated_at = null }: PageProps) {
    const { t, locale } = useI18n();
    const { brand } = usePage<SharedProps>().props;
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const hasProvidedContent = Boolean(content || (sections && sections.length > 0));

    const intro: Record<string, string> = {
        en: 'We collect only what is needed to run your family’s account, deliver lessons and verify payments. We never sell data and we never profile children for advertising.',
        ar: 'نجمع فقط ما يلزم لتشغيل حساب أسرتك وتقديم الدروس والتحقق من الدفع. لا نبيع البيانات ولا نستخدم الأطفال لأغراض إعلانية.',
        fr: 'Nous ne collectons que les données nécessaires au compte familial, aux leçons et à la vérification des paiements. Nous ne les vendons pas.',
    };
    const fallback: Record<string, Array<{ title: string; body: string }>> = {
        en: [
            {
                title: 'What we store',
                body: 'A parent email address, optional billing details, child display names and avatars chosen by you, and learning progress needed to show certificates. Children do not need an email address or a password.',
            },
            {
                title: 'How we use it',
                body: 'To provide the courses you purchased, keep kid mode working, answer support requests and verify payments before access is activated.',
            },
            {
                title: 'Your choices',
                body: 'You may ask us to correct or delete your family data at any time. Some learning records may be kept briefly to prevent fraud or to meet legal obligations.',
            },
        ],
        ar: [
            {
                title: 'ما الذي نحفظه؟',
                body: 'بريد الوالد، وبيانات فاتورة اختيارية، وأسماء الأطفال وصورهم التي تختارها أنت، وسجلات التقدم اللازمة لإظهار الشهادات. لا يحتاج الطفل إلى بريد أو كلمة مرور.',
            },
            {
                title: 'كيف نستخدمه؟',
                body: 'لتقديم الكورسات التي اشتريتها، وتشغيل وضع الطفل، والرد على طلبات الدعم، والتحقق من الدفع قبل تفعيل الوصول.',
            },
            {
                title: 'خياراتك',
                body: 'يمكنك طلب تصحيح بيانات أسرتك أو حذفها في أي وقت. قد نحتفظ ببعض السجلات فترة قصيرة لمنع الاحتيال أو الوفاء بالتزام قانوني.',
            },
        ],
        fr: [
            {
                title: 'Ce que nous conservons',
                body: 'L’e-mail du parent, des données de facturation facultatives, les prénoms et avatars choisis par vous, et la progression nécessaire aux certificats. Les enfants n’ont ni e-mail ni mot de passe.',
            },
            {
                title: 'Comment nous l’utilisons',
                body: 'Pour fournir les cours achetés, faire fonctionner le mode enfant, répondre au support et vérifier les paiements avant l’accès.',
            },
            {
                title: 'Vos choix',
                body: 'Vous pouvez demander la correction ou la suppression des données de votre famille à tout moment.',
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
            <Head title={t('legal.privacy')} />
            <PageHero
                eyebrow={t('nav.about')}
                title={t('legal.privacy')}
                subtitle={updated_at ? `${t('legal.updated')} ${updated_at}` : t('legal.updated')}
            />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px]">
                <article className="prose-lma min-w-0 space-y-8">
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
                            {locale === 'ar' ? 'التزامنا تجاه الأطفال' : locale === 'fr' ? 'Notre engagement envers les enfants' : 'Our commitment to children'}
                        </h2>
                        <ul className="mt-4 space-y-3">
                            {notices.map((notice) => (
                                <li key={notice} className={cn('flex items-start gap-2 text-sm leading-relaxed', arabic)}>
                                    <LockKeyhole className="mt-1 size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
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
                    <nav className="space-y-1 rounded-2xl border bg-card p-4 text-sm" aria-label={t('legal.privacy')}>
                        <Link href="/terms" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.terms')}</Link>
                        <Link href="/refunds" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.refunds')}</Link>
                        <Link href="/faq" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('nav.faq')}</Link>
                    </nav>
                </aside>
            </div>
        </>
    );
}
