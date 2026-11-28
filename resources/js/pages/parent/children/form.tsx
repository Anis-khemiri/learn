import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { ChildAvatar } from '@/components/lma/child-avatar';
import { Field } from '@/components/lma/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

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

type AgeGroup = {
    id: number;
    name: string;
    name_ar: string;
    min_age: number;
    max_age: number;
};

type Avatar = {
    key: string;
    label: string;
    color: string;
};

type PageProps = {
    child: Child | null;
    ageGroups: AgeGroup[];
    avatars: Avatar[];
};

const CHILD_LOCALES = [
    { value: 'ar', label: 'العربية' },
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
];

const selectClass =
    'border-input flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';

export default function ChildForm({ child, ageGroups, avatars }: PageProps) {
    const { t, locale } = useI18n();
    const editing = child !== null;

    const form = useForm<{
        display_name: string;
        birth_year: string;
        age_group_id: string;
        avatar_key: string;
        locale: string;
        status: string;
    }>({
        display_name: child?.display_name ?? '',
        birth_year: child?.birth_year !== null && child?.birth_year !== undefined ? String(child.birth_year) : '',
        age_group_id: child?.age_group_id !== null && child?.age_group_id !== undefined ? String(child.age_group_id) : '',
        avatar_key: child?.avatar_key ?? 'adam',
        locale: child?.locale ?? 'ar',
        status: child?.status ?? 'active',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (editing) {
            form.patch(`/parent/children/${child.id}`);
        } else {
            form.post('/parent/children');
        }
    };

    return (
        <>
            <Head title={editing ? t('parent.editChildTitle') : t('parent.addChildTitle')} />

            <div className="mx-auto max-w-2xl space-y-6">
                <header>
                    <Button asChild variant="ghost" size="sm" className="mb-2">
                        <Link href="/parent/children">
                            <ArrowLeft className="size-4 rtl-flip" />
                            {t('common.back')}
                        </Link>
                    </Button>
                    <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                        {editing ? t('parent.editChildTitle') : t('parent.addChildTitle')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t('parent.childrenSubtitle')}</p>
                </header>

                <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                    <Field
                        label={t('parent.childName')}
                        htmlFor="display_name"
                        required
                        error={form.errors.display_name}
                    >
                        <Input
                            id="display_name"
                            value={form.data.display_name}
                            onChange={(event) => form.setData('display_name', event.target.value)}
                            maxLength={40}
                            required
                            autoComplete="off"
                        />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label={t('parent.birthYear')}
                            htmlFor="birth_year"
                            error={form.errors.birth_year}
                            hint={t('common.optional')}
                        >
                            <Input
                                id="birth_year"
                                type="number"
                                inputMode="numeric"
                                min={new Date().getFullYear() - 18}
                                max={new Date().getFullYear()}
                                value={form.data.birth_year}
                                onChange={(event) => form.setData('birth_year', event.target.value)}
                            />
                        </Field>

                        <Field
                            label={t('parent.ageGroup')}
                            htmlFor="age_group_id"
                            error={form.errors.age_group_id}
                            hint={t('common.optional')}
                        >
                            <select
                                id="age_group_id"
                                className={selectClass}
                                value={form.data.age_group_id}
                                onChange={(event) => form.setData('age_group_id', event.target.value)}
                            >
                                <option value="">{t('common.all')}</option>
                                {ageGroups.map((group) => (
                                    <option key={group.id} value={group.id}>
                                        {locale === 'ar' ? group.name_ar : group.name} ({group.min_age}–{group.max_age})
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold">{t('parent.childLocale')}</legend>
                        <div className="flex flex-wrap gap-2">
                            {CHILD_LOCALES.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => form.setData('locale', option.value)}
                                    aria-pressed={form.data.locale === option.value}
                                    className={cn(
                                        'min-h-11 rounded-xl border px-4 text-sm font-semibold transition-colors',
                                        form.data.locale === option.value
                                            ? 'border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-100'
                                            : 'hover:bg-muted',
                                    )}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                        {form.errors.locale && (
                            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                                {form.errors.locale}
                            </p>
                        )}
                    </fieldset>

                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold">{t('parent.avatar')}</legend>
                        <div className="flex flex-wrap gap-2">
                            {avatars.map((avatar) => {
                                const selected = form.data.avatar_key === avatar.key;
                                return (
                                    <button
                                        key={avatar.key}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => form.setData('avatar_key', avatar.key)}
                                        className={cn(
                                            'relative flex min-h-20 min-w-20 flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-colors',
                                            selected ? 'border-teal-600 bg-teal-50 dark:bg-teal-950' : 'hover:bg-muted',
                                        )}
                                    >
                                        {selected && (
                                            <Check className=" absolute end-1 top-1 size-3.5 text-teal-700" aria-hidden="true" />
                                        )}
                                        <ChildAvatar avatarKey={avatar.key} size="md" />
                                        <span className="text-[11px] font-semibold">{avatar.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        {form.errors.avatar_key && (
                            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                                {form.errors.avatar_key}
                            </p>
                        )}
                    </fieldset>

                    {editing && (
                        <Field label={t('common.status')} htmlFor="status" error={form.errors.status}>
                            <select
                                id="status"
                                className={selectClass}
                                value={form.data.status}
                                onChange={(event) => form.setData('status', event.target.value)}
                            >
                                <option value="active">{t('status.active')}</option>
                                <option value="paused">{t('status.paused')}</option>
                                <option value="archived">{t('common.archived')}</option>
                            </select>
                        </Field>
                    )}

                    <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                        <Button type="submit" disabled={form.processing}>
                            <Save className="size-4" />
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                        <Button asChild type="button" variant="ghost">
                            <Link href="/parent/children">{t('common.cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
