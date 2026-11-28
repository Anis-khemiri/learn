import { Head, router } from '@inertiajs/react';
import { Search, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { Pagination } from '@/components/lma/pagination';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type Parent = {
    id: number;
    name: string;
    email: string;
    locale: string;
    children_count: number;
    email_verified: boolean;
    joined: string | null;
    last_login_at: string | null;
};

type Filters = {
    q: string | null;
};

type PageProps = {
    parents: Paginated<Parent>;
    filters: Filters;
};

export default function AdminParentsIndex({ parents, filters }: PageProps) {
    const { t } = useI18n();

    const submitFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const q = String(data.get('q') ?? '').trim();
        router.get(
            '/admin/parents',
            q ? { q } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Parents" />
            <div className="space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Parents</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                       Parent accounts and their family profiles.
                    </p>
                </div>

                <form
                    onSubmit={submitFilters}
                    className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto_auto] sm:items-end"
                >
                    <Field label={t('common.search')} htmlFor="parents-q">
                        <Input
                            id="parents-q"
                            name="q"
                            defaultValue={filters.q ?? ''}
                            placeholder="Parent name or email"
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
                            router.get('/admin/parents', {}, {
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
                    {parents.data.length === 0 ? (
                        <EmptyState title="No parents found" icon={Users} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[48rem] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                    <tr className="border-b">
                                        <th className="py-2 pe-3 font-semibold">{t('common.name')}</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.email')}</th>
                                        <th className="py-2 pe-3 font-semibold">{t('common.language')}</th>
                                        <th className="py-2 pe-3 text-center font-semibold">
                                            {t('common.children')}
                                        </th>
                                        <th className="py-2 pe-3 font-semibold">Email</th>
                                        <th className="py-2 pe-3 font-semibold">Joined</th>
                                        <th className="py-2 font-semibold">Last login</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parents.data.map((parent) => (
                                        <tr key={parent.id} className="border-b last:border-0">
                                            <td className="py-3 pe-3 font-semibold">{parent.name}</td>
                                            <td className="py-3 pe-3 text-muted-foreground">{parent.email}</td>
                                            <td className="py-3 pe-3 uppercase">{parent.locale}</td>
                                            <td className="py-3 pe-3 text-center font-bold">
                                                {parent.children_count}
                                            </td>
                                            <td className="py-3 pe-3">
                                                <StatusBadge
                                                    status={parent.email_verified ? 'approved' : 'pending'}
                                                    label={parent.email_verified ? 'Verified' : 'Unverified'}
                                                />
                                            </td>
                                            <td className="py-3 pe-3 text-xs text-muted-foreground">
                                                {parent.joined ?? '—'}
                                            </td>
                                            <td className="py-3 text-xs text-muted-foreground">
                                                {parent.last_login_at ?? '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <Pagination page={parents} />
                </section>
            </div>
        </>
    );
}
