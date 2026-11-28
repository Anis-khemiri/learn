import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Languages, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { StatusBadge } from '@/components/lma/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

const LOCALES = ['ar', 'en', 'fr'] as const;
type Locale = (typeof LOCALES)[number];

type Translation = {
    title: string;
    subtitle: string;
    short_description: string;
    description: string;
    objectives: string[];
};

type CourseEdit = {
    id: number;
    slug: string;
    category_id: number | null;
    age_group_id: number | null;
    status: string;
    is_featured: boolean;
    estimated_minutes: number;
    certificate_enabled: boolean;
    completion_threshold: number;
    sort_order: number;
    price: number | null;
    currency: string;
    translations: Partial<Record<Locale, Partial<Translation>>>;
};

type AgeGroup = {
    id: number;
    name_en: string;
    name_ar: string;
    min_age: number;
    max_age: number;
};

type Category = { id: number; name: string | null; name_ar: string | null };

type PageProps = {
    course: CourseEdit | null;
    ageGroups: AgeGroup[];
    categories: Category[];
};

type FormShape = {
    slug: string;
    category_id: string;
    age_group_id: string;
    is_featured: boolean;
    estimated_minutes: string;
    certificate_enabled: boolean;
    completion_threshold: string;
    sort_order: string;
    price: string;
    currency: string;
    translations: Record<Locale, Translation>;
};

const textareaClass =
    'min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function initialTranslations(course: CourseEdit | null): Record<Locale, Translation> {
    return LOCALES.reduce<Record<Locale, Translation>>(
        (all, locale) => {
            const source = course?.translations?.[locale];
            all[locale] = {
                title: source?.title ?? '',
                subtitle: source?.subtitle ?? '',
                short_description: source?.short_description ?? '',
                description: source?.description ?? '',
                objectives: source?.objectives ?? [],
            };
            return all;
        },
        {} as Record<Locale, Translation>,
    );
}

export default function AdminCourseForm({ course, ageGroups, categories }: PageProps) {
    const { t } = useI18n();
    const isEdit = course !== null;

    const form = useForm<FormShape>({
        slug: course?.slug ?? '',
        category_id: course?.category_id !== null && course?.category_id !== undefined ? String(course.category_id) : '',
        age_group_id:
            course?.age_group_id !== null && course?.age_group_id !== undefined
                ? String(course.age_group_id)
                : '',
        is_featured: course?.is_featured ?? false,
        estimated_minutes: course?.estimated_minutes !== undefined ? String(course.estimated_minutes) : '',
        certificate_enabled: course?.certificate_enabled ?? true,
        completion_threshold:
            course?.completion_threshold !== undefined ? String(course.completion_threshold) : '90',
        sort_order: course?.sort_order !== undefined ? String(course.sort_order) : '0',
        price: course?.price !== null && course?.price !== undefined ? String(course.price) : '',
        currency: course?.currency ?? 'USD',
        translations: initialTranslations(course),
    });

    const errorFor = (key: string): string | undefined =>
        form.errors[key as keyof typeof form.errors];

    const setTranslation = (locale: Locale, patch: Partial<Translation>) => {
        form.setData('translations', {
            ...form.data.translations,
            [locale]: { ...form.data.translations[locale], ...patch },
        });
    };

    const setObjective = (locale: Locale, index: number, value: string) => {
        const objectives = [...form.data.translations[locale].objectives];
        objectives[index] = value;
        setTranslation(locale, { objectives });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit && course) {
            form.patch(`/admin/courses/${course.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/courses');
        }
    };

    return (
        <>
            <Head title={isEdit ? 'Edit course | Admin' : 'New course | Admin'} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/admin/courses">
                                    <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                                    {t('common.back')}
                                </Link>
                            </Button>
                            {course && <StatusBadge status={course.status} />}
                        </div>
                        <h1 className="mt-1 text-2xl font-bold">
                            {isEdit ? 'Edit course' : 'Create course'}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Arabic is the canonical locale; write it with full tashkeel.
                        </p>
                    </div>
                    {course && (
                        <Button asChild variant="outline">
                            <Link href={`/admin/courses/${course.id}/curriculum`}>
                                Curriculum & publication gate
                            </Link>
                        </Button>
                    )}
                </div>

                {course?.status === 'published' && (
                    <Alert>
                        <AlertCircle className="size-4" aria-hidden="true" />
                        <AlertTitle>Published course</AlertTitle>
                        <AlertDescription>
                            Saving details does not change the publication state. Content changes
                            must pass the review gate in the curriculum screen before republishing.
                        </AlertDescription>
                    </Alert>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Translations</CardTitle>
                            <CardDescription>
                                Arabic (ar) and English (en) are required. French (fr) is optional.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {LOCALES.map((locale) => {
                                const value = form.data.translations[locale];
                                const canonical = locale === 'ar';
                                return (
                                    <section key={locale} className="space-y-4 rounded-xl border p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="flex items-center gap-2 font-semibold uppercase">
                                                <Languages className="size-4" aria-hidden="true" />
                                                {locale}
                                            </h3>
                                            {canonical ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-900 dark:text-teal-100">
                                                    <Sparkles className="size-3" aria-hidden="true" />
                                                    Canonical · full tashkeel required
                                                </span>
                                            ) : (
                                                <span className="text-[11px] text-muted-foreground">
                                                    {locale === 'fr' ? t('common.optional') : t('common.required')}
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <Field
                                                label="Title"
                                                htmlFor={`course-title-${locale}`}
                                                required={locale !== 'fr'}
                                                error={errorFor(`translations.${locale}.title`)}
                                                hint={
                                                    canonical
                                                        ? 'Vocalize every Arabic letter completely.'
                                                        : undefined
                                                }
                                            >
                                                <Input
                                                    id={`course-title-${locale}`}
                                                    dir={canonical ? 'rtl' : undefined}
                                                    value={value.title}
                                                    onChange={(event) =>
                                                        setTranslation(locale, {
                                                            title: event.target.value,
                                                        })
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Subtitle"
                                                htmlFor={`course-subtitle-${locale}`}
                                                error={errorFor(`translations.${locale}.subtitle`)}
                                            >
                                                <Input
                                                    id={`course-subtitle-${locale}`}
                                                    dir={canonical ? 'rtl' : undefined}
                                                    value={value.subtitle}
                                                    onChange={(event) =>
                                                        setTranslation(locale, {
                                                            subtitle: event.target.value,
                                                        })
                                                    }
                                                />
                                            </Field>
                                        </div>

                                        <Field
                                            label="Short description"
                                            htmlFor={`course-short-${locale}`}
                                            required={locale !== 'fr'}
                                            error={errorFor(`translations.${locale}.short_description`)}
                                            hint="Maximum 600 characters."
                                        >
                                            <textarea
                                                id={`course-short-${locale}`}
                                                dir={canonical ? 'rtl' : undefined}
                                                className={textareaClass}
                                                value={value.short_description}
                                                onChange={(event) =>
                                                    setTranslation(locale, {
                                                        short_description: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field
                                            label="Full description"
                                            htmlFor={`course-description-${locale}`}
                                            required={locale !== 'fr'}
                                            error={errorFor(`translations.${locale}.description`)}
                                        >
                                            <textarea
                                                id={`course-description-${locale}`}
                                                dir={canonical ? 'rtl' : undefined}
                                                className={`${textareaClass} min-h-40`}
                                                value={value.description}
                                                onChange={(event) =>
                                                    setTranslation(locale, {
                                                        description: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <div className="space-y-2">
                                            <p className="text-sm font-semibold">Learning objectives</p>
                                            {value.objectives.map((objective, index) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <Input
                                                        aria-label={`${locale} objective ${index + 1}`}
                                                        dir={canonical ? 'rtl' : undefined}
                                                        value={objective}
                                                        onChange={(event) =>
                                                            setObjective(locale, index, event.target.value)
                                                        }
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            setTranslation(locale, {
                                                                objectives: value.objectives.filter(
                                                                    (_, itemIndex) => itemIndex !== index,
                                                                ),
                                                            })
                                                        }
                                                    >
                                                        {t('common.remove')}
                                                    </Button>
                                                </div>
                                            ))}
                                            {errorFor(`translations.${locale}.objectives`) && (
                                                <p role="alert" className="text-xs font-medium text-red-600">
                                                    {errorFor(`translations.${locale}.objectives`)}
                                                </p>
                                            )}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setTranslation(locale, {
                                                        objectives: [...value.objectives, ''],
                                                    })
                                                }
                                            >
                                                {t('common.add')} objective
                                            </Button>
                                        </div>
                                    </section>
                                );
                            })}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Catalog settings</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Field label="Slug" htmlFor="course-slug" error={errorFor('slug')} hint="Optional; generated from the English title when empty.">
                                <Input
                                    id="course-slug"
                                    value={form.data.slug}
                                    onChange={(event) => form.setData('slug', event.target.value)}
                                />
                            </Field>
                            <Field label="Category" htmlFor="course-category" error={errorFor('category_id')}>
                                <select
                                    id="course-category"
                                    value={form.data.category_id}
                                    onChange={(event) => form.setData('category_id', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="">—</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name ?? category.name_ar ?? `#${category.id}`}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label={t('common.age')} htmlFor="course-age" error={errorFor('age_group_id')}>
                                <select
                                    id="course-age"
                                    value={form.data.age_group_id}
                                    onChange={(event) => form.setData('age_group_id', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="">—</option>
                                    {ageGroups.map((group) => (
                                        <option key={group.id} value={group.id}>
                                            {group.name_en} · {group.min_age}–{group.max_age}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field
                                label="Estimated minutes"
                                htmlFor="course-minutes"
                                error={errorFor('estimated_minutes')}
                            >
                                <Input
                                    id="course-minutes"
                                    type="number"
                                    min={0}
                                    max={10000}
                                    value={form.data.estimated_minutes}
                                    onChange={(event) =>
                                        form.setData('estimated_minutes', event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label="Completion threshold (%)"
                                htmlFor="course-threshold"
                                error={errorFor('completion_threshold')}
                            >
                                <Input
                                    id="course-threshold"
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={form.data.completion_threshold}
                                    onChange={(event) =>
                                        form.setData('completion_threshold', event.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Sort order" htmlFor="course-sort" error={errorFor('sort_order')}>
                                <Input
                                    id="course-sort"
                                    type="number"
                                    min={0}
                                    value={form.data.sort_order}
                                    onChange={(event) => form.setData('sort_order', event.target.value)}
                                />
                            </Field>
                            <div className="flex flex-col justify-end gap-3 md:col-span-2">
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={form.data.is_featured}
                                        onCheckedChange={(checked) =>
                                            form.setData('is_featured', checked === true)
                                        }
                                    />
                                    {t('common.featured')}
                                </label>
                                {errorFor('is_featured') && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {errorFor('is_featured')}
                                    </p>
                                )}
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={form.data.certificate_enabled}
                                        onCheckedChange={(checked) =>
                                            form.setData('certificate_enabled', checked === true)
                                        }
                                    />
                                    Certificate of completion enabled
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Linked product</CardTitle>
                            <CardDescription>
                                Leave the price empty for a free course. Saving a price creates or
                                updates the linked product.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Field label={t('common.price')} htmlFor="course-price" error={errorFor('price')}>
                                <Input
                                    id="course-price"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    max={99999}
                                    value={form.data.price}
                                    onChange={(event) => form.setData('price', event.target.value)}
                                />
                            </Field>
                            <Field label="Currency" htmlFor="course-currency" error={errorFor('currency')}>
                                <select
                                    id="course-currency"
                                    value={form.data.currency}
                                    onChange={(event) => form.setData('currency', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    {['USD', 'EUR', 'GBP', 'CAD', 'AUD'].map((currency) => (
                                        <option key={currency} value={currency}>
                                            {currency}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                        <Button asChild variant="ghost" type="button">
                            <Link href="/admin/courses">{t('common.cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
