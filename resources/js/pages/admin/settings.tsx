import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

type SettingKey =
    | 'brand.name'
    | 'brand.name_ar'
    | 'brand.support_email'
    | 'payments.manual.bank_name'
    | 'payments.manual.account_name'
    | 'payments.manual.iban'
    | 'payments.manual.swift'
    | 'content.min_tashkeel_coverage'
    | 'content.require_reviews';

type SettingValue = string | number | boolean | null;

type SettingsMap = Record<SettingKey, SettingValue>;

type VideoProvider = {
    label: string;
    security: string;
    configured: boolean;
};

type PageProps = {
    settings: SettingsMap;
    videoProviders: Record<string, VideoProvider>;
    gateway: string;
    locales: string[];
};

type SettingsForm = {
    'brand.name': string;
    'brand.name_ar': string;
    'brand.support_email': string;
    'payments.manual.bank_name': string;
    'payments.manual.account_name': string;
    'payments.manual.iban': string;
    'payments.manual.swift': string;
    'content.min_tashkeel_coverage': number;
    'content.require_reviews': boolean;
};

const asString = (value: SettingValue): string =>
    value === null || value === undefined ? '' : String(value);

const asNumber = (value: SettingValue): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
};

const asBoolean = (value: SettingValue): boolean =>
    value === true || value === 'true' || value === '1' || value === 1;

export default function AdminSettings({ settings, videoProviders, gateway, locales }: PageProps) {
    const { t } = useI18n();

    const form = useForm<SettingsForm>({
        'brand.name': asString(settings['brand.name']),
        'brand.name_ar': asString(settings['brand.name_ar']),
        'brand.support_email': asString(settings['brand.support_email']),
        'payments.manual.bank_name': asString(settings['payments.manual.bank_name']),
        'payments.manual.account_name': asString(settings['payments.manual.account_name']),
        'payments.manual.iban': asString(settings['payments.manual.iban']),
        'payments.manual.swift': asString(settings['payments.manual.swift']),
        'content.min_tashkeel_coverage': asNumber(settings['content.min_tashkeel_coverage']),
        'content.require_reviews': asBoolean(settings['content.require_reviews']),
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch('/admin/settings', { preserveScroll: true });
    };

    return (
        <>
            <Head title="Settings" />
            <div className="mx-auto max-w-4xl space-y-5">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">{t('common.settings')}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Branding, payment instructions and content gates.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    <Card>
                        <CardHeader>
                            <CardTitle>Brand</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="Academy name (English)"
                                htmlFor="brand-name"
                                required
                                error={form.errors['brand.name']}
                            >
                                <Input
                                    id="brand-name"
                                    name="brand.name"
                                    value={form.data['brand.name']}
                                    onChange={(event) =>
                                        form.setData({ 'brand.name': event.target.value })
                                    }
                                    maxLength={120}
                                    required
                                />
                            </Field>
                            <Field
                                label="Academy name (Arabic)"
                                htmlFor="brand-name-ar"
                                required
                                error={form.errors['brand.name_ar']}
                            >
                                <Input
                                    id="brand-name-ar"
                                    name="brand.name_ar"
                                    lang="ar"
                                    dir="rtl"
                                    value={form.data['brand.name_ar']}
                                    onChange={(event) =>
                                        form.setData({ 'brand.name_ar': event.target.value })
                                    }
                                    maxLength={120}
                                    required
                                />
                            </Field>
                            <Field
                                label={t('common.email')}
                                htmlFor="brand-support-email"
                                required
                                error={form.errors['brand.support_email']}
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="brand-support-email"
                                    name="brand.support_email"
                                    type="email"
                                    value={form.data['brand.support_email']}
                                    onChange={(event) =>
                                        form.setData({ 'brand.support_email': event.target.value })
                                    }
                                    maxLength={160}
                                    required
                                />
                            </Field>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Manual payment details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="Bank name"
                                htmlFor="manual-bank-name"
                                error={form.errors['payments.manual.bank_name']}
                            >
                                <Input
                                    id="manual-bank-name"
                                    name="payments.manual.bank_name"
                                    value={form.data['payments.manual.bank_name']}
                                    onChange={(event) =>
                                        form.setData({ 'payments.manual.bank_name': event.target.value })
                                    }
                                    maxLength={160}
                                />
                            </Field>
                            <Field
                                label="Account name"
                                htmlFor="manual-account-name"
                                error={form.errors['payments.manual.account_name']}
                            >
                                <Input
                                    id="manual-account-name"
                                    name="payments.manual.account_name"
                                    value={form.data['payments.manual.account_name']}
                                    onChange={(event) =>
                                        form.setData({ 'payments.manual.account_name': event.target.value })
                                    }
                                    maxLength={160}
                                />
                            </Field>
                            <Field
                                label="IBAN"
                                htmlFor="manual-iban"
                                error={form.errors['payments.manual.iban']}
                            >
                                <Input
                                    id="manual-iban"
                                    name="payments.manual.iban"
                                    value={form.data['payments.manual.iban']}
                                    onChange={(event) =>
                                        form.setData({ 'payments.manual.iban': event.target.value })
                                    }
                                    maxLength={60}
                                />
                            </Field>
                            <Field
                                label="SWIFT"
                                htmlFor="manual-swift"
                                error={form.errors['payments.manual.swift']}
                            >
                                <Input
                                    id="manual-swift"
                                    name="payments.manual.swift"
                                    value={form.data['payments.manual.swift']}
                                    onChange={(event) =>
                                        form.setData({ 'payments.manual.swift': event.target.value })
                                    }
                                    maxLength={40}
                                />
                            </Field>
                            <p className="text-xs text-muted-foreground sm:col-span-2">
                                Customers see these details after checkout. Access is only granted
                                after an administrator verifies the transfer.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Content quality gates</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <Field
                                label="Minimum tashkeel coverage (%)"
                                htmlFor="min-tashkeel"
                                required
                                error={form.errors['content.min_tashkeel_coverage']}
                            >
                                <Input
                                    id="min-tashkeel"
                                    name="content.min_tashkeel_coverage"
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.1"
                                    value={form.data['content.min_tashkeel_coverage']}
                                    onChange={(event) =>
                                        form.setData({
                                            'content.min_tashkeel_coverage': Number(event.target.value),
                                        })
                                    }
                                    required
                                />
                            </Field>
                            <div className="space-y-1.5">
                                <p className="text-sm font-semibold">Require scholarly reviews</p>
                                <label
                                    htmlFor="content-require-reviews"
                                    className="flex items-center gap-3 rounded-lg border p-3 text-sm"
                                >
                                    <Checkbox
                                        id="content-require-reviews"
                                        name="content.require_reviews"
                                        checked={form.data['content.require_reviews']}
                                        onCheckedChange={(checked) =>
                                            form.setData({ 'content.require_reviews': checked === true })
                                        }
                                    />
                                    <span>
                                        Block publication until all three reviews are approved.
                                    </span>
                                </label>
                                {form.errors['content.require_reviews'] && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {form.errors['content.require_reviews']}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center justify-end gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                    </div>
                </form>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <SettingsIcon className="size-4 text-teal-600" aria-hidden="true" />
                            Platform information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-muted-foreground">Payment gateway:</span>
                            <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800 dark:bg-teal-900 dark:text-teal-100">
                                {gateway}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-muted-foreground">{t('common.language')}:</span>
                            {locales.map((locale) => (
                                <span
                                    key={locale}
                                    className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold uppercase"
                                >
                                    {locale}
                                </span>
                            ))}
                        </div>
                        <div className="space-y-2">
                            <p className="font-semibold">Video providers</p>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[32rem] text-sm">
                                    <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-2 pe-3 font-semibold">Provider</th>
                                            <th className="py-2 pe-3 font-semibold">Label</th>
                                            <th className="py-2 pe-3 font-semibold">Security</th>
                                            <th className="py-2 font-semibold">Configured</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.entries(videoProviders).map(([key, provider]) => (
                                            <tr key={key} className="border-b last:border-0">
                                                <td className="py-2 pe-3 font-mono text-xs font-bold">
                                                    {key}
                                                </td>
                                                <td className="py-2 pe-3">{provider.label}</td>
                                                <td className="py-2 pe-3 text-xs">{provider.security}</td>
                                                <td className="py-2">
                                                    {provider.configured ? (
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                                                            <CheckCircle2
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Yes
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">
                                                            No
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
