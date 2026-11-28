import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Mail, ShieldCheck } from 'lucide-react';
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

export default function Terms({ content = null, sections = null, updated_at = null }: PageProps) {
    const { t, locale } = useI18n();
    const { brand } = usePage<SharedProps>().props;
    const arabic = cn(locale === 'ar' && 'arabic-text');
    const hasProvidedContent = Boolean(content || (sections && sections.length > 0));

    const intro: Record<string, string> = {
        en: 'These terms govern your use of Arabic Horizons Academy. By creating a parent account or placing an order, you agree to them.',
        ar: 'تحكم هذه الشروط استخدامك لأكاديمية آفاق العربية. بإنشاء حساب والد أو تقديم طلب، فإنك توافق عليها.',
        fr: 'Ces conditions régissent votre utilisation de Arabic Horizons Academy. En créant un compte parent ou une commande, vous les acceptez.',
    };
    const fallback: Record<string, Array<{ title: string; body: string }>> = {
        en: [
            {
                title: 'Parent accounts',
                body: 'The account holder is responsible for the details they provide and for supervising their child’s use of the platform. One parent account can manage several child profiles.',
            },
            {
                title: 'Purchases and access',
                body: 'An order reserves your courses. Access is activated only after our team verifies the transfer; no access is granted at checkout itself.',
            },
            {
                title: 'Respectful use',
                body: 'Lessons are licensed for your family. Please do not share playback links, download videos or attempt to extract course material.',
            },
            {
                title: 'Certificates',
                body: 'Certificates are issued after course completion and show only a first name and the course title. Anyone with the verification code may confirm authenticity.',
            },
        ],
        ar: [
            {
                title: 'حسابات الوالدين',
                body: 'صاحب الحساب مسؤول عن البيانات التي يدخلها وعن إشرافه على استخدام طفله للمنصة. يمكن لحساب والد واحد إدارة عدة ملفات أطفال.',
            },
            {
                title: 'الشراء والوصول',
                body: 'الطلب يحجز الكورسات لك، ولا يُفعّل الوصول إلا بعد تحقق فريقنا من التحويل؛ لا يُمنح وصول عند إتمام الطلب نفسه.',
            },
            {
                title: 'حسن الاستخدام',
                body: 'الدروس مرخّصة لأسرتك. يرجى عدم مشاركة روابط التشغيل أو تنزيل الفيديوهات أو محاولة استخراج محتوى الكورس.',
            },
            {
                title: 'الشهادات',
                body: 'تُصدر الشهادات بعد إتمام الكورس، وتعرض الاسم الأول وعنوان الكورس فقط. يمكن لمن يملك رمز التحقق التأكد من صحتها.',
            },
        ],
        fr: [
            {
                title: 'Comptes parents',
                body: 'Le titulaire du compte est responsable des informations fournies et de la supervision de son enfant. Un compte parent peut gérer plusieurs profils.',
            },
            {
                title: 'Achats et accès',
                body: 'Une commande réserve les cours. L’accès n’est activé qu’après vérification du virement par notre équipe.',
            },
            {
                title: 'Usage respectueux',
                body: 'Les leçons sont concédées pour votre famille. Ne partagez pas les liens de lecture et ne tentez pas d’extraire le contenu.',
            },
            {
                title: 'Certificats',
                body: 'Les certificats sont délivrés après la fin du cours et n’affichent que le prénom et le titre du cours.',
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
            <Head title={t('legal.terms')} />
            <PageHero
                eyebrow={t('nav.about')}
                title={t('legal.terms')}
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
                            {locale === 'ar' ? 'حدود واضحة' : locale === 'fr' ? 'Des limites claires' : 'Clear boundaries'}
                        </h2>
                        <ul className="mt-4 space-y-3">
                            {notices.map((notice) => (
                                <li key={notice} className={cn('flex items-start gap-2 text-sm leading-relaxed', arabic)}>
                                    <FileText className="mt-0.5 size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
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
                    <nav className="space-y-1 rounded-2xl border bg-card p-4 text-sm" aria-label={t('legal.terms')}>
                        <Link href="/privacy" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.privacy')}</Link>
                        <Link href="/refunds" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('legal.refunds')}</Link>
                        <Link href="/faq" className="block rounded-lg px-3 py-2 hover:bg-muted">{t('nav.faq')}</Link>
                    </nav>
                </aside>
            </div>
        </>
    );
}
