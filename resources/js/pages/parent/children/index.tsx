import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpenCheck, LogIn, Pencil, Plus, Users } from 'lucide-react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

type Child = {
    id: number;
    public_id: string;
    display_name: string;
    birth_year: number | null;
    age: number;
    age_group_id: number | null;
    age_group: string | null;
    avatar_key: string;
    locale: string;
    status: string;
    courses_count: number;
    last_active_at: string | null;
};

type PageProps = {
    children: Child[];
    canAdd: boolean;
};

export default function ChildrenIndex({ children, canAdd }: PageProps) {
    const { t } = useI18n();
    const enterForm = useForm({});

    return (
        <>
            <Head title={t('parent.childrenTitle')} />

            <div className="space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                            {t('parent.childrenTitle')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t('parent.childrenSubtitle')}</p>
                    </div>
                    {canAdd && (
                        <Button asChild>
                            <Link href="/parent/children/create">
                                <Plus className="size-4" />
                                {t('parent.addChild')}
                            </Link>
                        </Button>
                    )}
                </header>

                {children.length === 0 ? (
                    <EmptyState
                        title={t('parent.noChildren')}
                        description={t('parent.childrenSubtitle')}
                        icon={Users}
                        action={
                            canAdd ? (
                                <Button asChild size="sm">
                                    <Link href="/parent/children/create">{t('parent.addChild')}</Link>
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {children.map((child) => (
                            <article key={child.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="flex items-start gap-3">
                                    <ChildAvatar avatarKey={child.avatar_key} size="lg" />
                                    <div className="min-w-0 flex-1">
                                        <h2 className="truncate text-lg font-bold">{child.display_name}</h2>
                                        <p className="text-xs text-muted-foreground">
                                            {child.age} {t('common.age')}
                                            {child.age_group ? ` · ${child.age_group}` : ''}
                                        </p>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                            <StatusBadge status={child.status} label={t(`status.${child.status}`)} />
                                            <span className="text-xs text-muted-foreground">
                                                {t('common.language')}: {child.locale.toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <dl className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="rounded-lg bg-muted/60 p-2">
                                        <dt className="text-muted-foreground">{t('common.courses')}</dt>
                                        <dd className="mt-0.5 inline-flex items-center gap-1 font-bold">
                                            <BookOpenCheck className="size-3.5" aria-hidden="true" />
                                            {child.courses_count}
                                        </dd>
                                    </div>
                                    <div className="rounded-lg bg-muted/60 p-2">
                                        <dt className="text-muted-foreground">{t('common.activity')}</dt>
                                        <dd className="mt-0.5 truncate font-bold">
                                            {child.last_active_at ?? t('common.unknown')}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                                    <Button
                                        size="sm"
                                        onClick={() => enterForm.post(`/parent/children/${child.id}/enter`)}
                                        disabled={enterForm.processing}
                                    >
                                        <LogIn className="size-4" />
                                        {t('parent.enterKidMode')}
                                    </Button>
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={`/parent/children/${child.id}/edit`}>
                                            <Pencil className="size-4" />
                                            {t('common.edit')}
                                        </Link>
                                    </Button>
                                    <ConfirmAction
                                        action={`/parent/children/${child.id}`}
                                        message={t('parent.archiveConfirm', { name: child.display_name })}
                                    >
                                        {t('parent.archiveChild')}
                                    </ConfirmAction>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
