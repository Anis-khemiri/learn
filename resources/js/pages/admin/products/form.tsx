import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Languages, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

const LOCALES = ['ar', 'en', 'fr'] as const;
type Locale = (typeof LOCALES)[number];

type Translation = { name: string; description: string; features: string[] };

type ProductEdit = {
    id: number;
    slug: string;
    type: string;
    course_id: number | null;
    course_ids: number[];
    price: number;
    compare_at_price: number | null;
    currency: string;
    seat_limit: number | null;
    is_active: boolean;
    sort_order: number;
    translations: Partial<Record<Locale, Partial<Translation>>>;
};

type CourseOption = { id: number; title: string | null; title_ar: string | null };

type PageProps = {
    product: ProductEdit | null;
    types: string[];
    courses: CourseOption[];
    currencies: string[];
};

type FormShape = {
    slug: string;
    type: string;
    course_id: string;
    course_ids: number[];
    price: string;
    compare_at_price: string;
    currency: string;
    seat_limit: string;
    is_active: boolean;
    sort_order: string;
    translations: Record<Locale, Translation>;
};

const textareaClass =
    'min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function initialTranslations(product: ProductEdit | null): Record<Locale, Translation> {
    return LOCALES.reduce<Record<Locale, Translation>>(
        (all, locale) => {
            const source = product?.translations?.[locale];
            all[locale] = {
                name: source?.name ?? '',
                description: source?.description ?? '',
                features: source?.features ?? [],
            };
            return all;
        },
        {} as Record<Locale, Translation>,
    );
}

export default function AdminProductForm({ product, types, courses, currencies }: PageProps) {
    const { t } = useI18n();
    const isEdit = product !== null;

    const form = useForm<FormShape>({
        slug: product?.slug ?? '',
        type: product?.type ?? (types.includes('course') ? 'course' : (types[0] ?? '')),
        course_id:
            product?.course_id !== null && product?.course_id !== undefined
                ? String(product.course_id)
                : '',
        course_ids: product?.course_ids ?? [],
        price: product?.price !== undefined ? String(product.price) : '',
        compare_at_price:
            product?.compare_at_price !== null && product?.compare_at_price !== undefined
                ? String(product.compare_at_price)
                : '',
        currency: product?.currency ?? currencies[0] ?? 'USD',
        seat_limit:
            product?.seat_limit !== null && product?.seat_limit !== undefined
                ? String(product.seat_limit)
                : '',
        is_active: product?.is_active ?? true,
        sort_order: product?.sort_order !== undefined ? String(product.sort_order) : '0',
        translations: initialTranslations(product),
    });

    const errorFor = (key: string): string | undefined =>
        form.errors[key as keyof typeof form.errors];

    const setTranslation = (locale: Locale, patch: Partial<Translation>) => {
        form.setData('translations', {
            ...form.data.translations,
            [locale]: { ...form.data.translations[locale], ...patch },
        });
    };

    const toggleCourseId = (id: number) => {
        const ids = form.data.course_ids;
        form.setData(
            'course_ids',
            ids.includes(id) ? ids.filter((courseId) => courseId !== id) : [...ids, id],
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isEdit && product) {
            form.patch(`/admin/products/${product.id}`, { preserveScroll: true });
        } else {
            form.post('/admin/products');
        }
    };

    return (
        <>
            <Head title={isEdit ? 'Edit product | Admin' : 'New product | Admin'} />

            <div className="space-y-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/admin/products">
                            <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                            {t('common.back')}
                        </Link>
                    </Button>
                    <h1 className="mt-1 text-2xl font-bold">
                        {isEdit ? 'Edit product' : 'Create product'}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Arabic names are canonical. Prices are stored per currency.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Pricing</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Field label="Type" htmlFor="product-type" required error={errorFor('type')}>
                                <select
                                    id="product-type"
                                    value={form.data.type}
                                    onChange={(event) => form.setData('type', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    {types.map((type) => (
                                        <option key={type} value={type}>
                                            {type.replaceAll('_', ' ')}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Slug" htmlFor="product-slug" error={errorFor('slug')} hint="Optional; generated from the English name when empty.">
                                <Input
                                    id="product-slug"
                                    value={form.data.slug}
                                    onChange={(event) => form.setData('slug', event.target.value)}
                                />
                            </Field>
                            <Field label={t('common.price')} htmlFor="product-price" required error={errorFor('price')}>
                                <Input
                                    id="product-price"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    max={99999}
                                    value={form.data.price}
                                    onChange={(event) => form.setData('price', event.target.value)}
                                />
                            </Field>
                            <Field
                                label="Compare-at price"
                                htmlFor="product-compare"
                                error={errorFor('compare_at_price')}
                            >
                                <Input
                                    id="product-compare"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    max={99999}
                                    value={form.data.compare_at_price}
                                    onChange={(event) =>
                                        form.setData('compare_at_price', event.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Currency" htmlFor="product-currency" required error={errorFor('currency')}>
                                <select
                                    id="product-currency"
                                    value={form.data.currency}
                                    onChange={(event) => form.setData('currency', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    {currencies.map((currency) => (
                                        <option key={currency} value={currency}>
                                            {currency}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Seat limit" htmlFor="product-seats" error={errorFor('seat_limit')}>
                                <Input
                                    id="product-seats"
                                    type="number"
                                    min={1}
                                    max={20}
                                    value={form.data.seat_limit}
                                    onChange={(event) => form.setData('seat_limit', event.target.value)}
                                />
                            </Field>
                            <Field label="Sort order" htmlFor="product-sort" error={errorFor('sort_order')}>
                                <Input
                                    id="product-sort"
                                    type="number"
                                    min={0}
                                    value={form.data.sort_order}
                                    onChange={(event) => form.setData('sort_order', event.target.value)}
                                />
                            </Field>
                            <div className="flex flex-col justify-end gap-2">
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={form.data.is_active}
                                        onCheckedChange={(checked) =>
                                            form.setData('is_active', checked === true)
                                        }
                                    />
                                    Active (visible for purchase)
                                </label>
                                {errorFor('is_active') && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {errorFor('is_active')}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {form.data.type === 'course' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Linked course</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Field label={t('common.course')} htmlFor="product-course" error={errorFor('course_id')}>
                                    <select
                                        id="product-course"
                                        value={form.data.course_id}
                                        onChange={(event) =>
                                            form.setData('course_id', event.target.value)
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="">—</option>
                                        {courses.map((course) => (
                                            <option key={course.id} value={course.id}>
                                                {course.title ?? course.title_ar ?? `#${course.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            </CardContent>
                        </Card>
                    )}

                    {form.data.type === 'bundle' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Bundle items</CardTitle>
                                <CardDescription>
                                    Select the courses included in this bundle.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {errorFor('course_ids') && (
                                    <p role="alert" className="text-xs font-medium text-red-600">
                                        {errorFor('course_ids')}
                                    </p>
                                )}
                                {courses.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No courses available.</p>
                                ) : (
                                    courses.map((course) => (
                                        <label
                                            key={course.id}
                                            className="flex items-center gap-3 rounded-lg border p-3 text-sm"
                                        >
                                            <input
                                                type="checkbox"
                                                className="size-4 rounded border-input"
                                                checked={form.data.course_ids.includes(course.id)}
                                                onChange={() => toggleCourseId(course.id)}
                                            />
                                            <span className="font-medium">
                                                {course.title ?? course.title_ar ?? `#${course.id}`}
                                            </span>
                                            <span className="text-xs text-muted-foreground" dir="rtl">
                                                {course.title_ar ?? ''}
                                            </span>
                                        </label>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Translations</CardTitle>
                            <CardDescription>
                                Arabic (ar) and English (en) names are required; French is optional.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {LOCALES.map((locale) => {
                                const value = form.data.translations[locale];
                                const canonical = locale === 'ar';
                                return (
                                    <section key={locale} className="space-y-3 rounded-xl border p-4">
                                        <h3 className="flex items-center gap-2 font-semibold uppercase">
                                            <Languages className="size-4" aria-hidden="true" />
                                            {locale}
                                            {canonical && (
                                                <span className="inline-flex items-center gap-1 text-xs font-normal normal-case text-teal-700 dark:text-teal-300">
                                                    <Sparkles className="size-3" aria-hidden="true" />
                                                    Canonical · full tashkeel
                                                </span>
                                            )}
                                        </h3>
                                        <Field
                                            label="Name"
                                            htmlFor={`product-name-${locale}`}
                                            required={locale !== 'fr'}
                                            error={errorFor(`translations.${locale}.name`)}
                                        >
                                            <Input
                                                id={`product-name-${locale}`}
                                                dir={canonical ? 'rtl' : undefined}
                                                value={value.name}
                                                onChange={(event) =>
                                                    setTranslation(locale, { name: event.target.value })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Description"
                                            htmlFor={`product-description-${locale}`}
                                            error={errorFor(`translations.${locale}.description`)}
                                        >
                                            <textarea
                                                id={`product-description-${locale}`}
                                                dir={canonical ? 'rtl' : undefined}
                                                className={textareaClass}
                                                value={value.description}
                                                onChange={(event) =>
                                                    setTranslation(locale, {
                                                        description: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Features (one per line)"
                                            htmlFor={`product-features-${locale}`}
                                            error={
                                                errorFor(`translations.${locale}.features`) ??
                                                errorFor(`translations.${locale}.features.0`)
                                            }
                                        >
                                            <textarea
                                                id={`product-features-${locale}`}
                                                dir={canonical ? 'rtl' : undefined}
                                                className={textareaClass}
                                                value={value.features.join('\n')}
                                                onChange={(event) =>
                                                    setTranslation(locale, {
                                                        features: event.target.value
                                                            .split('\n')
                                                            .map((line) => line.trim())
                                                            .filter((line) => line.length > 0),
                                                    })
                                                }
                                            />
                                        </Field>
                                    </section>
                                );
                            })}
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')}
                        </Button>
                        <Button asChild variant="ghost" type="button">
                            <Link href="/admin/products">{t('common.cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
