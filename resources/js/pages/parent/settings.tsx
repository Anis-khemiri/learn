import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Palette, Save } from 'lucide-react';
import { Field } from '@/components/lma/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';
import type { SharedProps } from '@/types/shared';

type Profile = {
    name: string;
    email: string;
    locale: string;
    country_code: string | null;
    phone: string | null;
    marketing_opt_in: boolean;
};

type PageProps = {
    profile: Profile;
};

const selectClass =
    'border-input flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';

export default function ParentSettings({ profile }: PageProps) {
    const { t, locale } = useI18n();
    const locales = usePage<SharedProps>().props.locales;

    const form = useForm<{
        name: string;
        locale: string;
        country_code: string;
        phone: string;
        marketing_opt_in: boolean;
    }>({
        name: profile.name,
        locale: profile.locale,
        country_code: profile.country_code ?? '',
        phone: profile.phone ?? '',
        marketing_opt_in: profile.marketing_opt_in,
    });

    return (
        <>
            <Head title={t('parent.settingsTitle')} />

            <div className="mx-auto max-w-2xl space-y-6">
                <header>
                    <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                        {t('parent.settingsTitle')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t('parent.settingsSubtitle')}</p>
                </header>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.patch('/parent/settings', { preserveScroll: true });
                    }}
                    className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label={t('common.name')} htmlFor="name" required error={form.errors.name}>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                maxLength={120}
                                required
                                autoComplete="name"
                            />
                        </Field>

                        <Field label={t('common.email')} htmlFor="email">
                            <Input id="email" value={profile.email} readOnly disabled className="bg-muted" />
                        </Field>

                        <Field label={t('common.language')} htmlFor="locale" required error={form.errors.locale}>
                            <select
                                id="locale"
                                className={selectClass}
                                value={form.data.locale}
                                onChange={(event) => form.setData('locale', event.target.value)}
                            >
                                {locales.map((option) => (
                                    <option key={option} value={option}>
                                        {option === 'ar' ? 'العربية' : option === 'fr' ? 'Français' : 'English'}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label={t('parent.country')} htmlFor="country_code" error={form.errors.country_code}>
                            <Input
                                id="country_code"
                                value={form.data.country_code}
                                onChange={(event) => form.setData('country_code', event.target.value.toUpperCase())}
                                maxLength={2}
                                placeholder="EG"
                                dir="ltr"
                            />
                        </Field>

                        <Field label={t('parent.phone')} htmlFor="phone" error={form.errors.phone}>
                            <Input
                                id="phone"
                                type="tel"
                                value={form.data.phone}
                                onChange={(event) => form.setData('phone', event.target.value)}
                                maxLength={32}
                                dir="ltr"
                            />
                        </Field>
                    </div>

                    <label htmlFor="marketing_opt_in" className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border p-3">
                        <Checkbox
                            id="marketing_opt_in"
                            checked={form.data.marketing_opt_in}
                            onCheckedChange={(checked) => form.setData('marketing_opt_in', checked === true)}
                        />
                        <span className="text-sm font-medium">{t('parent.marketing')}</span>
                    </label>
                    {form.errors.marketing_opt_in && (
                        <p role="alert" className="text-xs font-medium text-red-600">
                            {form.errors.marketing_opt_in}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                        <Button type="submit" disabled={form.processing}>
                            <Save className="size-4" />
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                    </div>
                </form>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="mb-3 text-base font-bold">
                        {locale === 'ar' ? 'إعدادات إضافية' : 'More settings'}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/settings/password">
                                <KeyRound className="size-4" />
                                {locale === 'ar' ? 'كلمة المرور' : 'Password'}
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                            <Link href="/settings/appearance">
                                <Palette className="size-4" />
                                {locale === 'ar' ? 'المظهر' : 'Appearance'}
                            </Link>
                        </Button>
                    </div>
                </section>
            </div>
        </>
    );
}
