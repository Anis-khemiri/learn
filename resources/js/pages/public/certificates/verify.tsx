import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Award, BadgeCheck, CircleAlert, ShieldX } from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { PageHero } from '@/components/lma/page-hero';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Certificate = {
    serial_number: string;
    child_name: string;
    course_title_ar: string;
    course_title: string | null;
    issued_at: string | null;
    revoked_at: string | null;
};

type PageProps = {
    found: boolean;
    valid: boolean;
    certificate: Certificate | null;
};

export default function CertificateVerify({ found, valid, certificate }: PageProps) {
    const { t, locale } = useI18n();
    const page = usePage();
    const rawCode = page.url.split('/certificates/verify/')[1]?.split('?')[0]?.split('#')[0] ?? '';

    let attemptedCode = '';
    try {
        attemptedCode = decodeURIComponent(rawCode);
    } catch {
        attemptedCode = rawCode;
    }
    const hasAttempt = attemptedCode.trim().length > 0;

    const form = useForm<{ code: string }>({ code: attemptedCode });

    useEffect(() => {
        form.setData('code', attemptedCode);
    }, [attemptedCode]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const code = form.data.code.trim().toUpperCase();

        if (!code) {
            form.setError(
                'code',
                locale === 'ar'
                    ? 'يرجى إدخال رمز التحقق.'
                    : locale === 'fr'
                      ? 'Veuillez saisir le code de vérification.'
                      : 'Please enter the verification code.',
            );
            return;
        }

        form.clearErrors('code');
        router.get(`/certificates/verify/${encodeURIComponent(code)}`, {}, { preserveScroll: true });
    };

    const dateFormatter = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <>
            <Head title={t('verify.title')} />
            <PageHero eyebrow={t('common.certificates')} title={t('verify.title')} subtitle={t('verify.subtitle')} />

            <div className="lma-container grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <form onSubmit={submit} className="h-fit rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    <Field
                        label={t('verify.code')}
                        htmlFor="verification-code"
                        error={form.errors.code}
                        hint={locale === 'ar' ? 'ستجد الرمز مطبوعًا أعلى الشهادة.' : locale === 'fr' ? 'Le code figure en haut du certificat.' : 'The code is printed at the top of the certificate.'}
                        required
                    >
                        <Input
                            id="verification-code"
                            name="code"
                            value={form.data.code}
                            onChange={(event) => form.setData('code', event.target.value)}
                            placeholder="LMA-XXXXXX"
                            autoComplete="off"
                            className="font-mono uppercase tracking-wider"
                            required
                        />
                    </Field>
                    <Button type="submit" className="mt-6 w-full sm:w-auto">
                        <Award className="size-4" aria-hidden="true" />
                        {t('verify.check')}
                    </Button>
                </form>

                {hasAttempt && (
                    <section className="min-w-0" aria-live="polite">
                        {!found ? (
                            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100">
                                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                <div>
                                    <h2 className="font-bold">{t('verify.notFound')}</h2>
                                    <p className="mt-1 text-sm opacity-90">{t('verify.subtitle')}</p>
                                </div>
                            </div>
                        ) : !valid ? (
                            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100">
                                <ShieldX className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                <div>
                                    <h2 className="font-bold">
                                        {certificate?.revoked_at ? t('verify.revoked') : t('verify.invalid')}
                                    </h2>
                                    {certificate?.revoked_at && (
                                        <p className="mt-1 text-sm opacity-90">
                                            {t('common.date')}: {dateFormatter.format(new Date(`${certificate.revoked_at}T00:00:00`))}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : certificate ? (
                            <div className="overflow-hidden rounded-2xl border border-teal-200 bg-card shadow-sm dark:border-teal-800">
                                <div className="flex items-center gap-3 bg-teal-50 px-6 py-4 text-teal-900 dark:bg-teal-950 dark:text-teal-100">
                                    <BadgeCheck className="size-6 shrink-0" aria-hidden="true" />
                                    <h2 className="font-display text-lg font-extrabold">{t('verify.valid')}</h2>
                                </div>
                                <dl className="divide-y px-6">
                                    <div className="grid gap-1 py-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                                        <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('verify.serial')}</dt>
                                        <dd className="break-all font-mono text-sm font-semibold">{certificate.serial_number}</dd>
                                    </div>
                                    <div className="grid gap-1 py-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                                        <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('verify.issuedTo')}</dt>
                                        <dd className="text-sm font-semibold">{certificate.child_name}</dd>
                                    </div>
                                    <div className="grid gap-1 py-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                                        <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('verify.course')}</dt>
                                        <dd>
                                            <p className="arabic-text text-base font-bold leading-loose">{certificate.course_title_ar}</p>
                                            {certificate.course_title && (
                                                <p className={cn('mt-1 text-sm text-muted-foreground', locale === 'ar' && 'arabic-text')}>
                                                    {certificate.course_title}
                                                </p>
                                            )}
                                        </dd>
                                    </div>
                                    {certificate.issued_at && (
                                        <div className="grid gap-1 py-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                                            <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('verify.issuedAt')}</dt>
                                            <dd className="text-sm font-semibold">
                                                {dateFormatter.format(new Date(`${certificate.issued_at}T00:00:00`))}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                {t('common.empty')}
                            </div>
                        )}
                    </section>
                )}
            </div>

            <div className="lma-container pb-12 text-center text-sm text-muted-foreground">
                <Link href="/parent/certificates" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
                    {t('common.certificates')}
                </Link>
            </div>
        </>
    );
}
