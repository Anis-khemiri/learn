import { Head, router } from '@inertiajs/react';
import { ScrollText, Search } from 'lucide-react';
import { Fragment } from 'react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { Pagination } from '@/components/lma/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type AuditLog = {
    id: number;
    actor: string | null;
    actor_role: string | null;
    action: string;
    subject_type: string | null;
    subject_id: number | string | null;
    before: unknown;
    after: unknown;
    created_at: string | null;
};

type Filters = {
    action: string | null;
};

type PageProps = {
    logs: Paginated<AuditLog>;
    filters: Filters;
};

const json = (value: unknown) => JSON.stringify(value ?? {}, null, 2);

export default function AdminAuditIndex({ logs, filters }: PageProps) {
    const { t } = useI18n();

    const submitFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const action = String(data.get('action') ?? '').trim();
        router.get(
            '/admin/audit',
            action ? { action } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Audit log" />
            <div className="space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Audit log</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Who changed what, and when. Values are recorded before and after each action.
                    </p>
                </div>

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto_auto] sm:items-end"
                >
                    <Field label="Action" htmlFor="audit-action">
                        <Input
                            id="audit-action"
                            name="action"
                            defaultValue={filters.action ?? ''}
                            placeholder="e.g. order.refunded, settings.updated"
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
                            router.get('/admin/audit', {}, {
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
                    {logs.data.length === 0 ? (
                        <EmptyState title="No audit entries found" icon={ScrollText} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[48rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">{t('common.date')}</th>
                                        <th className="py-2 pe-3 font-semibold">Actor</th>
                                        <th className="py-2 pe-3 font-semibold">Action</th>
                                        <th className="py-2 pe-3 font-semibold">Subject</th>
                                        <th className="py-2 font-semibold">Changes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.data.map((log) => (
                                        <Fragment key={log.id}>
                                            <tr className="border-b">
                                                <td className="py-3 pe-3 align-top text-xs text-muted-foreground">
                                                    {log.created_at ?? '—'}
                                                </td>
                                                <td className="py-3 pe-3 align-top">
                                                    <p className="font-semibold">{log.actor ?? 'System'}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {log.actor_role ?? '—'}
                                                    </p>
                                                </td>
                                                <td className="py-3 pe-3 align-top">
                                                    <code className="rounded bg-muted px-2 py-1 text-xs font-bold">
                                                        {log.action}
                                                    </code>
                                                </td>
                                                <td className="py-3 pe-3 align-top text-xs">
                                                    <p className="font-semibold">
                                                        {log.subject_type ?? '—'}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {log.subject_id === null ? '—' : `#${log.subject_id}`}
                                                    </p>
                                                </td>
                                                <td className="py-3 align-top text-xs text-muted-foreground">
                                                    Recorded JSON below
                                                </td>
                                            </tr>
                                            <tr className="border-b last:border-0">
                                                <td colSpan={5} className="bg-muted/30 px-3 py-3">
                                                    <div className="grid gap-3 lg:grid-cols-2">
                                                        <div className="min-w-0">
                                                            <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                                                Before
                                                            </p>
                                                            <pre className="max-h-56 overflow-auto rounded-lg border bg-card p-3 text-[11px] leading-relaxed">
                                                                {json(log.before)}
                                                            </pre>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                                                After
                                                            </p>
                                                            <pre className="max-h-56 overflow-auto rounded-lg border bg-card p-3 text-[11px] leading-relaxed">
                                                                {json(log.after)}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        </Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Pagination page={logs} />
                </section>
            </div>
        </>
    );
}
