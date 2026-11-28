import { Head, router } from '@inertiajs/react';
import { Search, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type Child = {
    id: number;
    display_name: string;
    parent: string | null;
    parent_email: string | null;
    age: number | null;
    age_group: string | null;
    courses_count: number;
    status: string;
    last_active_at: string | null;
};

type Filters = {
    q: string | null;
};

type PageProps = {
    children: Paginated<Child>;
    filters: Filters;
};

export default function AdminChildrenIndex({ children, filters }: PageProps) {
    const { t } = useI18n();

    const submitFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const q = String(data.get('q') ?? '').trim();
        router.get(
            '/admin/children',
            q ? { q } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const statusLabel = (status: string) => {
        if (status === 'archived') {
            return t('common.archived');
        }
        if (status === 'active') {
            return t('status.active');
        }
        if (status === 'paused') {
            return t('status.paused');
        }
        return status.replaceAll('_', ' ');
    };

    return (
        <>
            <Head title="Children" />
            <div className="space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">{t('common.children')}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                       Child profiles stay private to their parent account.
                    </p>
                </div>

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto_auto] sm:items-end"
                >
                    <Field label={t('common.search')} htmlFor="children-q">
                        <Input
                            id="children-q"
                            name="q"
                            defaultValue={filters.q ?? ''}
                            placeholder="Child display name"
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
                            router.get('/admin/children', {}, {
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
                    {children.data.length === 0 ? (
                        <EmptyState title="No child profiles found" icon={ShieldCheck} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[52rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">{t('common.name')}</th>
                                        <th className="py-2 pe-3 font-semibold">Parent</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.age')}</th>
                                        <th className="py-2 pe-3 font-semibold">Age group</th>
                                        <th className="py-2 pe-3 text-center font-semibold">
                                            {t('common.courses')}
                                        </th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.status')}</th>
                                        <th className="py-2 font-semibold">Last active</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {children.data.map((child) => (
                                        <tr key={child.id} className="border-b last:border-0">
                                            <td className="py-3 pe-3 font-semibold">{child.display_name}</td>
                                            <td className="py-3 pe-3">
                                                <p>{child.parent ?? '—'}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {child.parent_email ?? '—'}
                                                </p>
                                            </td>
                                            <td className="py-3 pe-3">
                                                {child.age === null ? '—' : child.age}
                                            </td>
                                            <td className="py-3 pe-3 text-xs">{child.age_group ?? '—'}</td>
                                            <td className="py-3 pe-3 text-center font-bold">
                                                {child.courses_count}
                                            </td>
                                            <td className="py-3 pe-3">
                                                <StatusBadge
                                                    status={child.status}
                                                    label={statusLabel(child.status)}
                                                />
                                            </td>
                                            <td className="py-3 text-xs text-muted-foreground">
                                                {child.last_active_at ?? '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Pagination page={children} />
                </section>
            </div>
        </>
    );
}
