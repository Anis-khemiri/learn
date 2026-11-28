import { Head, Link } from '@inertiajs/react';
import { Award, Download, ShieldCheck } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type Certificate = {
    id: number;
    public_id: string;
    serial_number: string;
    child_name: string | null;
    course_title: string | null;
    course_title_ar: string | null;
    issued_at: string | null;
    verification_code: string;
    revoked: boolean;
};

type PageProps = {
    certificates: Certificate[];
};

export default function CertificatesIndex({ certificates }: PageProps) {
    const { t, locale } = useI18n();

    return (
        <>
            <Head title={t('parent.certificatesTitle')} />

            <div className="space-y-6">
                <header>
                    <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                        {t('parent.certificatesTitle')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t('parent.certificatesSubtitle')}</p>
                </header>

                {certificates.length === 0 ? (
                    <EmptyState
                        title={t('parent.noCertificates')}
                        icon={Award}
                        action={
                            <Button asChild size="sm" variant="outline">
                                <Link href="/parent/courses">{t('parent.coursesTitle')}</Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {certificates.map((certificate) => (
                            <article key={certificate.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="flex items-start gap-3">
                                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold-50 text-gold-700 dark:bg-gold-900/40 dark:text-gold-200">
                                        <Award className="size-6" aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <h2 className="truncate font-bold">
                                            {locale === 'ar' && certificate.course_title_ar
                                                ? certificate.course_title_ar
                                                : certificate.course_title ?? certificate.course_title_ar ?? t('common.course')}
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            {t('common.child')}: {certificate.child_name ?? t('common.unknown')}
                                        </p>
                                    </div>
                                    {certificate.revoked && (
                                        <StatusBadge status="archived" label={t('common.archived')} />
                                    )}
                                </div>

                                <dl className="space-y-1 rounded-xl bg-muted/50 p-3 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">{t('verify.serial')}</dt>
                                        <dd className="truncate font-semibold" dir="ltr">{certificate.serial_number}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <dt className="text-muted-foreground">{t('verify.issuedAt')}</dt>
                                        <dd className="font-semibold">{certificate.issued_at ?? '—'}</dd>
                                    </div>
                                </dl>

                                <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                                    <Button asChild size="sm">
                                        <Link href={`/parent/certificates/${certificate.id}/download`}>
                                            <Download className="size-4" />
                                            {t('common.download')}
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/certificates/verify/${certificate.verification_code}`}>
                                            <ShieldCheck className="size-4" />
                                            {t('common.verify')}
                                        </Link>
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
