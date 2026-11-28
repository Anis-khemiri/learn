import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, CheckCircle2, Copy, Plus, Video } from 'lucide-react';
import type { FormEvent } from 'react';
import { ConfirmAction } from '@/components/lma/confirm-action';
import { EmptyState } from '@/components/lma/empty-state';
import { Field } from '@/components/lma/field';
import { StatusBadge } from '@/components/lma/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

type LessonRow = {
    id: number;
    title: string | null;
    title_ar: string | null;
    status: string;
    duration_seconds: number;
    is_preview: boolean;
    has_video: boolean;
    quiz_id: number | null;
    sort_order: number;
};

type SectionRow = {
    id: number;
    title: string | null;
    title_ar: string | null;
    sort_order: number;
    lessons: LessonRow[];
};

type PageProps = {
    course: {
        id: number;
        slug: string;
        title: string | null;
        title_ar: string | null;
        status: string;
    };
    sections: SectionRow[];
    blockers: string[];
};

function SectionSettings({ section }: { section: SectionRow }) {
    const { t } = useI18n();
    const form = useForm({
        title_ar: section.title_ar ?? '',
        title_en: section.title ?? '',
        title_fr: '',
        sort_order: String(section.sort_order),
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(`/admin/sections/${section.id}`, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="grid gap-3 border-t bg-muted/20 p-4 sm:grid-cols-4 sm:items-end">
            <Field label="Title (AR)" htmlFor={`section-ar-${section.id}`} error={form.errors.title_ar}>
                <Input
                    id={`section-ar-${section.id}`}
                    dir="rtl"
                    value={form.data.title_ar}
                    onChange={(event) => form.setData('title_ar', event.target.value)}
                />
            </Field>
            <Field label="Title (EN)" htmlFor={`section-en-${section.id}`} error={form.errors.title_en}>
                <Input
                    id={`section-en-${section.id}`}
                    value={form.data.title_en}
                    onChange={(event) => form.setData('title_en', event.target.value)}
                />
            </Field>
            <Field
                label="Sort order"
                htmlFor={`section-sort-${section.id}`}
                error={form.errors.sort_order}
            >
                <Input
                    id={`section-sort-${section.id}`}
                    type="number"
                    min={0}
                    value={form.data.sort_order}
                    onChange={(event) => form.setData('sort_order', event.target.value)}
                />
            </Field>
            <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" size="sm" disabled={form.processing}>
                    {form.processing ? t('common.saving') : t('common.save')}
                </Button>
                <ConfirmAction
                    action={`/admin/sections/${section.id}`}
                    message="Delete this section? Move or delete its lessons first."
                >
                    {t('common.delete')}
                </ConfirmAction>
            </div>
        </form>
    );
}

export default function AdminCourseCurriculum({ course, sections, blockers }: PageProps) {
    const { t } = useI18n();
    const lessonCount = sections.reduce((total, section) => total + section.lessons.length, 0);
    const videoCount = sections.reduce(
        (total, section) => total + section.lessons.filter((lesson) => lesson.has_video).length,
        0,
    );
    const canPublish = blockers.length === 0 && course.status !== 'published';

    const sectionForm = useForm({
        title_ar: '',
        title_en: '',
        title_fr: '',
        description_ar: '',
    });

    const lessonForm = useForm({
        section_id: sections[0] ? String(sections[0].id) : '',
        title_ar: '',
        title_en: '',
        title_fr: '',
        duration_seconds: '',
        is_preview: false,
    });

    const publishForm = useForm({});
    const unpublishForm = useForm({});
    const duplicateForm = useForm({});

    const addSection = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        sectionForm.post(`/admin/courses/${course.id}/sections`, {
            preserveScroll: true,
            onSuccess: () => sectionForm.reset(),
        });
    };

    const addLesson = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        lessonForm.post(`/admin/courses/${course.id}/lessons`, { preserveScroll: true });
    };

    return (
        <>
            <Head title={`Curriculum: ${course.title ?? course.slug} | Admin`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/admin/courses">
                                <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                                {t('common.back')}
                            </Link>
                        </Button>
                        <h1 className="mt-1 text-2xl font-bold">Curriculum</h1>
                        <p className="text-sm text-muted-foreground" dir="rtl">
                            {course.title_ar ?? course.title ?? course.slug}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadge status={course.status} />
                            <span className="text-xs text-muted-foreground">
                                {lessonCount} {t('common.lessons')} · {videoCount} with video attached
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/courses/${course.id}/edit`}>{t('common.edit')} course</Link>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={duplicateForm.processing}
                            onClick={() =>
                                duplicateForm.post(`/admin/courses/${course.id}/duplicate`, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <Copy className="size-4" aria-hidden="true" />
                            Duplicate as draft
                        </Button>
                    </div>
                </div>

                <Card
                    className={
                        blockers.length === 0
                            ? 'border-teal-300 bg-teal-50/60 dark:bg-teal-950/20'
                            : 'border-orange-300 bg-orange-50/60 dark:bg-orange-950/20'
                    }
                >
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            {blockers.length === 0 ? (
                                <CheckCircle2 className="size-5 text-teal-600" aria-hidden="true" />
                            ) : (
                                <AlertCircle className="size-5 text-orange-600" aria-hidden="true" />
                            )}
                            Publication gate
                        </CardTitle>
                        <CardDescription>
                            Publishing is enforced server-side. This button is only available when
                            every blocker below is resolved.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {blockers.length === 0 ? (
                            <p className="text-sm font-medium text-teal-800 dark:text-teal-200">
                                All lessons have a title, a ready video (or preview status) and the
                                required review approvals.
                            </p>
                        ) : (
                            <ul className="list-disc space-y-1 ps-5 text-sm">
                                {blockers.map((blocker, index) => (
                                    <li key={`${index}-${blocker}`}>{blocker}</li>
                                ))}
                            </ul>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {course.status === 'published' ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={unpublishForm.processing}
                                    onClick={() =>
                                        unpublishForm.post(`/admin/courses/${course.id}/unpublish`, {
                                            preserveScroll: true,
                                        })
                                    }
                                >
                                    Move back to draft
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    disabled={!canPublish || publishForm.processing}
                                    title={
                                        canPublish
                                            ? undefined
                                            : 'Resolve every publication blocker first.'
                                    }
                                    onClick={() =>
                                        publishForm.post(`/admin/courses/${course.id}/publish`, {
                                            preserveScroll: true,
                                        })
                                    }
                                >
                                    Publish course
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
                    <div className="space-y-4">
                        {sections.length === 0 ? (
                            <EmptyState
                                title="No sections yet"
                                description="Add a section, then fill it with lessons."
                                icon={Plus}
                            />
                        ) : (
                            sections
                                .slice()
                                .sort((a, b) => a.sort_order - b.sort_order)
                                .map((section) => (
                                    <Card key={section.id} className="gap-0 overflow-hidden py-0">
                                        <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 px-4 py-3">
                                            <div>
                                                <h2 className="font-bold">{section.title ?? section.title_ar ?? 'Untitled section'}</h2>
                                                <p className="text-xs text-muted-foreground" dir="rtl">
                                                    {section.title_ar ?? '—'}
                                                </p>
                                            </div>
                                            <span className="text-xs text-muted-foreground">
                                                Order {section.sort_order} · {section.lessons.length}{' '}
                                                {t('common.lessons')}
                                            </span>
                                        </div>
                                        <div className="divide-y">
                                            {section.lessons.length === 0 ? (
                                                <p className="px-4 py-4 text-sm text-muted-foreground">
                                                    No lessons in this section.
                                                </p>
                                            ) : (
                                                section.lessons
                                                    .slice()
                                                    .sort((a, b) => a.sort_order - b.sort_order)
                                                    .map((lesson) => (
                                                        <div
                                                            key={lesson.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                                        >
                                                            <div className="min-w-0 space-y-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <Link
                                                                        href={`/admin/lessons/${lesson.id}/edit`}
                                                                        className="font-semibold hover:underline"
                                                                    >
                                                                        {lesson.title ?? lesson.title_ar ?? `#${lesson.id}`}
                                                                    </Link>
                                                                    <StatusBadge status={lesson.status} />
                                                                    {lesson.is_preview && (
                                                                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-900 dark:text-sky-100">
                                                                            Free preview
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-muted-foreground" dir="rtl">
                                                                    {lesson.title_ar ?? '—'}
                                                                </p>
                                                                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Video className="size-3" aria-hidden="true" />
                                                                        {lesson.has_video
                                                                            ? 'Video attached'
                                                                            : 'No video attached'}
                                                                    </span>
                                                                    <span>
                                                                        {lesson.duration_seconds}s · order{' '}
                                                                        {lesson.sort_order}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-1">
                                                                <Button asChild variant="outline" size="sm">
                                                                    <Link
                                                                        href={`/admin/lessons/${lesson.id}/edit`}
                                                                    >
                                                                        {t('common.edit')}
                                                                    </Link>
                                                                </Button>
                                                                <Button asChild variant="ghost" size="sm">
                                                                    <Link
                                                                        href={`/admin/lessons/${lesson.id}/quiz`}
                                                                    >
                                                                        {lesson.quiz_id
                                                                            ? t('common.quiz')
                                                                            : 'Add quiz'}
                                                                    </Link>
                                                                </Button>
                                                                <ConfirmAction
                                                                    action={`/admin/lessons/${lesson.id}/duplicate`}
                                                                    method="post"
                                                                    message="Duplicate this lesson as a draft?"
                                                                    variant="ghost"
                                                                >
                                                                    <Copy className="size-4" aria-hidden="true" />
                                                                </ConfirmAction>
                                                                <ConfirmAction
                                                                    action={`/admin/lessons/${lesson.id}`}
                                                                    message="Delete this lesson? This cannot be undone."
                                                                >
                                                                    {t('common.delete')}
                                                                </ConfirmAction>
                                                            </div>
                                                        </div>
                                                    ))
                                            )}
                                        </div>
                                        <SectionSettings section={section} />
                                    </Card>
                                ))
                        )}
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Add section</CardTitle>
                                <CardDescription>Arabic title is canonical.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={addSection} className="space-y-3">
                                    <Field label="Title (AR)" htmlFor="new-section-ar" required error={sectionForm.errors.title_ar}>
                                        <Input
                                            id="new-section-ar"
                                            dir="rtl"
                                            value={sectionForm.data.title_ar}
                                            onChange={(event) =>
                                                sectionForm.setData('title_ar', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field label="Title (EN)" htmlFor="new-section-en" required error={sectionForm.errors.title_en}>
                                        <Input
                                            id="new-section-en"
                                            value={sectionForm.data.title_en}
                                            onChange={(event) =>
                                                sectionForm.setData('title_en', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field label="Title (FR)" htmlFor="new-section-fr" error={sectionForm.errors.title_fr}>
                                        <Input
                                            id="new-section-fr"
                                            value={sectionForm.data.title_fr}
                                            onChange={(event) =>
                                                sectionForm.setData('title_fr', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Description (AR)"
                                        htmlFor="new-section-description"
                                        error={sectionForm.errors.description_ar}
                                    >
                                        <Input
                                            id="new-section-description"
                                            dir="rtl"
                                            value={sectionForm.data.description_ar}
                                            onChange={(event) =>
                                                sectionForm.setData('description_ar', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Button type="submit" disabled={sectionForm.processing} className="w-full">
                                        <Plus className="size-4" aria-hidden="true" />
                                        {t('common.add')} section
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Add lesson</CardTitle>
                                <CardDescription>
                                    Lesson sort order is assigned automatically.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={addLesson} className="space-y-3">
                                    <Field label="Section" htmlFor="lesson-section" required error={lessonForm.errors.section_id}>
                                        <select
                                            id="lesson-section"
                                            value={lessonForm.data.section_id}
                                            onChange={(event) =>
                                                lessonForm.setData('section_id', event.target.value)
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        >
                                            <option value="">—</option>
                                            {sections.map((section) => (
                                                <option key={section.id} value={section.id}>
                                                    {section.title ?? section.title_ar ?? `#${section.id}`}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                    <Field label="Title (AR)" htmlFor="new-lesson-ar" required error={lessonForm.errors.title_ar}>
                                        <Input
                                            id="new-lesson-ar"
                                            dir="rtl"
                                            value={lessonForm.data.title_ar}
                                            onChange={(event) =>
                                                lessonForm.setData('title_ar', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field label="Title (EN)" htmlFor="new-lesson-en" required error={lessonForm.errors.title_en}>
                                        <Input
                                            id="new-lesson-en"
                                            value={lessonForm.data.title_en}
                                            onChange={(event) =>
                                                lessonForm.setData('title_en', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field label="Title (FR)" htmlFor="new-lesson-fr" error={lessonForm.errors.title_fr}>
                                        <Input
                                            id="new-lesson-fr"
                                            value={lessonForm.data.title_fr}
                                            onChange={(event) =>
                                                lessonForm.setData('title_fr', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Duration (seconds)"
                                        htmlFor="new-lesson-duration"
                                        error={lessonForm.errors.duration_seconds}
                                    >
                                        <Input
                                            id="new-lesson-duration"
                                            type="number"
                                            min={0}
                                            max={7200}
                                            value={lessonForm.data.duration_seconds}
                                            onChange={(event) =>
                                                lessonForm.setData('duration_seconds', event.target.value)
                                            }
                                        />
                                    </Field>
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            className="size-4 rounded border-input"
                                            checked={lessonForm.data.is_preview}
                                            onChange={(event) =>
                                                lessonForm.setData('is_preview', event.target.checked)
                                            }
                                        />
                                        Free preview (no video required for publication)
                                    </label>
                                    <Button
                                        type="submit"
                                        disabled={lessonForm.processing || sections.length === 0}
                                        className="w-full"
                                    >
                                        <Plus className="size-4" aria-hidden="true" />
                                        {t('common.add')} lesson
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
