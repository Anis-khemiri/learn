import { Head, router } from '@inertiajs/react';
import { Award, ExternalLink, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type Certificate = {
    id: number;
    serial_number: string;
    child_name: string | null;
    course_title_ar: string | null;
    issued_at: string | null;
    revoked: boolean;
    verification_code: string | null;
};

type Filters = {
    q: string | null;
};

type PageProps = {
    certificates: Paginated<Certificate>;
    filters: Filters;
};

export default function AdminCertificatesIndex({ certificates, filters }: PageProps) {
    const { t } = useI18n();

    const submitFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const q = String(data.get('q') ?? '').trim();
        router.get(
            '/admin/certificates',
            q ? { q } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Certificates" />
            <div className="space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">
                        {t('common.certificates')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Issued certificates and their verification codes.
                    </p>
                </div>

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto_auto] sm:items-end"
                >
                    <Field label={t('common.search')} htmlFor="certificates-q">
                        <Input
                            id="certificates-q"
                            name="q"
                            defaultValue={filters.q ?? ''}
                            placeholder="Serial number or child name"
                        />
                    </Field>
                    <Button type="submit">
                        <Search className="size-4" aria-hidden="true" />
                        {t('common.filter')}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            router.get('/admin/certificates', {}, {
                                preserveState: true,
                                preserveScroll: true,
                                replace: true,
                            })
                        }
                    >
                        {t('common.reset')}
                    </Button>
                </form>

                <section className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
                    {certificates.data.length === 0 ? (
                        <EmptyState title="No certificates found" icon={Award} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[54rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">Serial</th>
                                        <th className="py-2 pe-3 font-semibold">Child</th>
                                        <th className="py-2 pe-3 font-semibold" lang="ar" dir="rtl">
                                            {t('common.course')}
                                        </th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.date')}</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.verify')}</th>
                                        <th className="py-2 text-end font-semibold">
                                            {t('common.actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {certificates.data.map((certificate) => (
                                        <tr key={certificate.id} className="border-b last:border-0">
                                            <td className="py-3 pe-3 font-mono text-xs font-bold">
                                                {certificate.serial_number}
                                            </td>
                                            <td className="py-3 pe-3 font-semibold">
                                                {certificate.child_name ?? '—'}
                                            </td>
                                            <td className="py-3 pe-3" lang="ar" dir="rtl">
                                                {certificate.course_title_ar ?? '—'}
                                            </td>
                                            <td className="py-3 pe-3 text-xs text-muted-foreground">
                                                {certificate.issued_at ?? '—'}
                                            </td>
                                            <td className="py-3 pe-3">
                                                <StatusBadge
                                                    status={certificate.revoked ? 'cancelled' : 'approved'}
                                                    label={certificate.revoked ? 'Revoked' : 'Valid'}
                                                />
                                            </td>
                                            <td className="py-3 pe-3">
                                                {certificate.verification_code ? (
                                                    <a
                                                        href={`/certificates/verify/${encodeURIComponent(certificate.verification_code)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline dark:text-teal-300"
                                                    >
                                                        {certificate.verification_code}
                                                        <ExternalLink className="size-3" aria-hidden="true" />
                                                    </a>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>
                                            <td className="py-3 text-end">
                                                <ConfirmAction
                                                    action={`/admin/certificates/${certificate.id}/regenerate`}
                                                    method="post"
                                                    message="Regenerate the PDF for this certificate?"
                                                    variant="outline"
                                                >
                                                    Regenerate PDF
                                                </ConfirmAction>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Pagination page={certificates} />
                </section>
            </div>
        </>
    );
}
