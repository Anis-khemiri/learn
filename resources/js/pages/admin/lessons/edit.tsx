import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, CheckCircle2, FileText, Languages, Upload } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { ProgressBar } from '@/components/lma/progress-bar';
import { StatusBadge } from '@/components/lma/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

const LOCALES = ['ar', 'en', 'fr'] as const;
type Locale = (typeof LOCALES)[number];
const REVIEW_STAGES = ['linguistic', 'islamic', 'educational'];

type QualityReport = {
    letters: number;
    diacritics: number;
    coverage: number;
    has_latin: boolean;
    issues: string[];
    passed: boolean;
};

type LessonTranslation = {
    title: string;
    description: string;
    script_ar: string;
    narration_ar: string;
    objectives: string[];
    activity_instructions: string;
};

type Lesson = {
    id: number;
    course_id: number;
    course_title: string | null;
    section_id: number;
    sort_order: number;
    duration_seconds: number;
    is_preview: boolean;
    status: string;
    completion_threshold: number | null;
    translations: Partial<Record<Locale, Partial<LessonTranslation>>>;
};

type Subtitle = {
    id: number;
    locale: string;
    label: string;
    status: string;
    has_file: boolean;
};

type Video = {
    id: number;
    provider: string;
    provider_video_id: string | null;
    status: string;
    security_level: string;
    duration_seconds: number | null;
    subtitles: Subtitle[];
};

type Quiz = { id: number; title: string | null; status: string; questions: number };
type Review = {
    id: number;
    stage: string;
    decision: string | null;
    notes: string | null;
    decided_at: string | null;
};
type Section = { id: number; title: string | null };

type PageProps = {
    lesson: Lesson;
    quality: { script: QualityReport; narration: QualityReport };
    video: Video | null;
    quizzes: Quiz[];
    reviews: Review[];
    sections: Section[];
};

type MainForm = {
    section_id: string;
    duration_seconds: string;
    is_preview: boolean;
    completion_threshold: string;
    translations: Record<Locale, LessonTranslation>;
};

type VideoForm = {
    provider: string;
    provider_video_id: string;
    duration_seconds: string;
    status: string;
};

type SubtitleForm = { locale: string; label: string; file: File | null };

const textareaClass =
    'min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function initialTranslations(lesson: Lesson): Record<Locale, LessonTranslation> {
    return LOCALES.reduce<Record<Locale, LessonTranslation>>(
        (all, locale) => {
            const source = lesson.translations?.[locale];
            all[locale] = {
                title: source?.title ?? '',
                description: source?.description ?? '',
                script_ar: source?.script_ar ?? '',
                narration_ar: source?.narration_ar ?? '',
                objectives: source?.objectives ?? [],
                activity_instructions: source?.activity_instructions ?? '',
            };
            return all;
        },
        {} as Record<Locale, LessonTranslation>,
    );
}

function QualityCard({ title, report }: { title: string; report: QualityReport }) {
    return (
        <div className="space-y-2 rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold">{title}</h4>
                <StatusBadge
                    status={report.passed ? 'approved' : 'changes_requested'}
                    label={report.passed ? 'Ready' : 'Needs work'}
                />
            </div>
            <ProgressBar value={report.coverage} tone={report.passed ? 'teal' : 'rose'} />
            <p className="text-xs text-muted-foreground">
                Tashkeel coverage: {report.coverage}% · {report.diacritics} diacritics /{' '}
                {report.letters} Arabic letters
            </p>
            {report.has_latin && (
                <p className="text-xs font-medium text-orange-700 dark:text-orange-300">
                    Latin characters detected inside Arabic content.
                </p>
            )}
            {report.issues.length > 0 && (
                <ul className="list-disc space-y-0.5 ps-5 text-xs text-red-600 dark:text-red-300">
                    {report.issues.map((issue, index) => (
                        <li key={`${index}-${issue}`}>{issue}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function AdminLessonEdit({
    lesson,
    quality,
    video,
    quizzes,
    reviews,
    sections,
}: PageProps) {
    const { t } = useI18n();
    const approvedStages = new Set(
        reviews.filter((review) => review.decision === 'approved').map((review) => review.stage),
    );

    const form = useForm<MainForm>({
        section_id: String(lesson.section_id),
        duration_seconds: String(lesson.duration_seconds),
        is_preview: lesson.is_preview,
        completion_threshold:
            lesson.completion_threshold !== null ? String(lesson.completion_threshold) : '',
        translations: initialTranslations(lesson),
    });

    const videoForm = useForm<VideoForm>({
        provider: video?.provider ?? 'youtube',
        provider_video_id: video?.provider_video_id ?? '',
        duration_seconds:
            video?.duration_seconds !== null && video?.duration_seconds !== undefined
                ? String(video.duration_seconds)
                : '',
        status: video?.status ?? 'pending',
    });

    const subtitleForm = useForm<SubtitleForm>({
        locale: 'ar',
        label: 'Arabic',
        file: null,
    });

    const errorFor = (key: string): string | undefined =>
        form.errors[key as keyof typeof form.errors];

    const setTranslation = (locale: Locale, patch: Partial<LessonTranslation>) => {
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
        form.patch(`/admin/lessons/${lesson.id}`, { preserveScroll: true });
    };

    const submitVideo = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        videoForm.post(`/admin/lessons/${lesson.id}/video`, { preserveScroll: true });
    };

    const uploadSubtitle = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        subtitleForm.post(`/admin/lessons/${lesson.id}/subtitles`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => subtitleForm.reset('file'),
        });
    };

    return (
        <>
            <Head title={`Edit lesson | Admin`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Button asChild variant="ghost" size="sm">
                            <Link href={`/admin/courses/${lesson.course_id}/curriculum`}>
                                <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                                {t('common.back')} to curriculum
                            </Link>
                        </Button>
                        <h1 className="mt-1 text-2xl font-bold">{t('common.edit')} lesson</h1>
                        <p className="text-sm text-muted-foreground">
                            {lesson.course_title ?? `Course #${lesson.course_id}`} · order{' '}
                            {lesson.sort_order}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            <StatusBadge status={lesson.status} />
                            {lesson.is_preview && (
                                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-900 dark:text-sky-100">
                                    Free preview
                                </span>
                            )}
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <Link href={`/admin/lessons/${lesson.id}/quiz`}>
                            {t('common.quiz')} editor
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <QualityCard title="Arabic script" report={quality.script} />
                    <QualityCard title="Arabic narration" report={quality.narration} />
                </div>

                <Alert>
                    <Languages className="size-4" aria-hidden="true" />
                    <AlertTitle>Arabic is canonical</AlertTitle>
                    <AlertDescription>
                        Script and narration must use full tashkeel with no Latin characters inside
                        Arabic text. Publication is blocked below the configured minimum coverage.
                    </AlertDescription>
                </Alert>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Lesson settings</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-3">
                            <Field label="Section" htmlFor="lesson-section" required error={errorFor('section_id')}>
                                <select
                                    id="lesson-section"
                                    value={form.data.section_id}
                                    onChange={(event) => form.setData('section_id', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    {sections.map((section) => (
                                        <option key={section.id} value={section.id}>
                                            {section.title ?? `#${section.id}`}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field
                                label="Duration (seconds)"
                                htmlFor="lesson-duration"
                                error={errorFor('duration_seconds')}
                            >
                                <Input
                                    id="lesson-duration"
                                    type="number"
                                    min={0}
                                    max={7200}
                                    value={form.data.duration_seconds}
                                    onChange={(event) =>
                                        form.setData('duration_seconds', event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label="Completion threshold (%)"
                                htmlFor="lesson-threshold"
                                error={errorFor('completion_threshold')}
                            >
                                <Input
                                    id="lesson-threshold"
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={form.data.completion_threshold}
                                    onChange={(event) =>
                                        form.setData('completion_threshold', event.target.value)
                                    }
                                />
                            </Field>
                            <label className="flex items-center gap-2 text-sm md:col-span-3">
                                <input
                                    type="checkbox"
                                    className="size-4 rounded border-input"
                                    checked={form.data.is_preview}
                                    onChange={(event) => form.setData('is_preview', event.target.checked)}
                                />
                                Free preview (exempt from the video readiness blocker)
                            </label>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Translations</CardTitle>
                            <CardDescription>
                                Arabic script, narration and activity instructions are canonical.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {LOCALES.map((locale) => {
                                const value = form.data.translations[locale];
                                const canonical = locale === 'ar';
                                return (
                                    <section key={locale} className="space-y-4 rounded-xl border p-4">
                                        <h3 className="font-semibold uppercase">
                                            {locale}
                                            {canonical && (
                                                <span className="ms-2 text-xs font-normal normal-case text-teal-700 dark:text-teal-300">
                                                    Canonical · full tashkeel
                                                </span>
                                            )}
                                        </h3>
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <Field
                                                label="Title"
                                                htmlFor={`lesson-title-${locale}`}
                                                required={locale !== 'fr'}
                                                error={errorFor(`translations.${locale}.title`)}
                                            >
                                                <Input
                                                    id={`lesson-title-${locale}`}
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
                                                label="Description"
                                                htmlFor={`lesson-description-${locale}`}
                                                error={errorFor(`translations.${locale}.description`)}
                                            >
                                                <Input
                                                    id={`lesson-description-${locale}`}
                                                    dir={canonical ? 'rtl' : undefined}
                                                    value={value.description}
                                                    onChange={(event) =>
                                                        setTranslation(locale, {
                                                            description: event.target.value,
                                                        })
                                                    }
                                                />
                                            </Field>
                                        </div>

                                        {canonical && (
                                            <>
                                                <Field
                                                    label="Arabic script (fully vocalized)"
                                                    htmlFor="lesson-script-ar"
                                                    error={errorFor('translations.ar.script_ar')}
                                                >
                                                    <textarea
                                                        id="lesson-script-ar"
                                                        dir="rtl"
                                                        className={`${textareaClass} min-h-48`}
                                                        value={value.script_ar}
                                                        onChange={(event) =>
                                                            setTranslation('ar', {
                                                                script_ar: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                                <Field
                                                    label="Arabic narration (fully vocalized)"
                                                    htmlFor="lesson-narration-ar"
                                                    error={errorFor('translations.ar.narration_ar')}
                                                >
                                                    <textarea
                                                        id="lesson-narration-ar"
                                                        dir="rtl"
                                                        className={`${textareaClass} min-h-40`}
                                                        value={value.narration_ar}
                                                        onChange={(event) =>
                                                            setTranslation('ar', {
                                                                narration_ar: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                                <Field
                                                    label="Activity instructions (AR)"
                                                    htmlFor="lesson-activity-ar"
                                                    error={errorFor('translations.ar.activity_instructions')}
                                                >
                                                    <textarea
                                                        id="lesson-activity-ar"
                                                        dir="rtl"
                                                        className={textareaClass}
                                                        value={value.activity_instructions}
                                                        onChange={(event) =>
                                                            setTranslation('ar', {
                                                                activity_instructions: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                            </>
                                        )}

                                        {canonical && (
                                            <div className="space-y-2">
                                                <p className="text-sm font-semibold">Objectives</p>
                                                {value.objectives.map((objective, index) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <Input
                                                            dir="rtl"
                                                            aria-label={`Arabic objective ${index + 1}`}
                                                            value={objective}
                                                            onChange={(event) =>
                                                                setObjective('ar', index, event.target.value)
                                                            }
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() =>
                                                                setTranslation('ar', {
                                                                    objectives: value.objectives.filter(
                                                                        (_, itemIndex) =>
                                                                            itemIndex !== index,
                                                                    ),
                                                                })
                                                            }
                                                        >
                                                            {t('common.remove')}
                                                        </Button>
                                                    </div>
                                                ))}
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setTranslation('ar', {
                                                            objectives: [...value.objectives, ''],
                                                        })
                                                    }
                                                >
                                                    {t('common.add')} objective
                                                </Button>
                                            </div>
                                        )}
                                    </section>
                                );
                            })}
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')} lesson
                        </Button>
                        <Button asChild variant="ghost" type="button">
                            <Link href={`/admin/courses/${lesson.course_id}/curriculum`}>
                                {t('common.cancel')}
                            </Link>
                        </Button>
                    </div>
                </form>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Video readiness</CardTitle>
                        <CardDescription>
                            Provider details are stored with the lesson; the server derives the
                            security level. Only ready videos satisfy the publication gate.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {video ? (
                            <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/30 p-3 text-sm">
                                <StatusBadge status={video.status} label={`Video: ${video.status}`} />
                                <span>Provider: {video.provider}</span>
                                <span>ID: {video.provider_video_id ?? '—'}</span>
                                <span>Security: {video.security_level}</span>
                            </div>
                        ) : (
                            <Alert variant="destructive">
                                <AlertCircle className="size-4" aria-hidden="true" />
                                <AlertTitle>No video attached</AlertTitle>
                                <AlertDescription>
                                    A ready video is required before the course can be published,
                                    unless this lesson is marked as a free preview.
                                </AlertDescription>
                            </Alert>
                        )}

                        <form onSubmit={submitVideo} className="grid gap-4 md:grid-cols-4 md:items-end">
                            <Field label="Provider" htmlFor="video-provider" error={videoForm.errors.provider}>
                                <select
                                    id="video-provider"
                                    value={videoForm.data.provider}
                                    onChange={(event) => videoForm.setData('provider', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="youtube">YouTube</option>
                                    <option value="bunny">Bunny</option>
                                    <option value="vimeo">Vimeo</option>
                                </select>
                            </Field>
                            <Field
                                label="Provider video ID"
                                htmlFor="video-provider-id"
                                error={videoForm.errors.provider_video_id}
                            >
                                <Input
                                    id="video-provider-id"
                                    value={videoForm.data.provider_video_id}
                                    onChange={(event) =>
                                        videoForm.setData('provider_video_id', event.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                label="Duration (seconds)"
                                htmlFor="video-duration"
                                error={videoForm.errors.duration_seconds}
                            >
                                <Input
                                    id="video-duration"
                                    type="number"
                                    min={0}
                                    max={7200}
                                    value={videoForm.data.duration_seconds}
                                    onChange={(event) =>
                                        videoForm.setData('duration_seconds', event.target.value)
                                    }
                                />
                            </Field>
                            <Field label="Status" htmlFor="video-status" error={videoForm.errors.status}>
                                <select
                                    id="video-status"
                                    value={videoForm.data.status}
                                    onChange={(event) => videoForm.setData('status', event.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="processing">Processing</option>
                                    <option value="ready">Ready</option>
                                    <option value="failed">Failed</option>
                                </select>
                            </Field>
                            <div className="md:col-span-4">
                                <Button type="submit" disabled={videoForm.processing} size="sm">
                                    {videoForm.processing ? t('common.saving') : 'Save video settings'}
                                </Button>
                            </div>
                        </form>

                        <div className="space-y-3 border-t pt-4">
                            <h4 className="flex items-center gap-2 text-sm font-semibold">
                                <FileText className="size-4" aria-hidden="true" />
                                Subtitle files
                            </h4>
                            {video?.subtitles?.length ? (
                                <ul className="flex flex-wrap gap-2">
                                    {video.subtitles.map((track) => (
                                        <li
                                            key={track.id}
                                            className="rounded-lg border bg-card px-3 py-2 text-xs"
                                        >
                                            <span className="font-bold">{track.locale}</span> ·{' '}
                                            {track.label} ·{' '}
                                            {track.has_file ? (
                                                <StatusBadge status={track.status} />
                                            ) : (
                                                'Missing file'
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    No subtitle tracks uploaded yet.
                                </p>
                            )}
                            <form onSubmit={uploadSubtitle} className="grid gap-3 sm:grid-cols-4 sm:items-end">
                                <Field label="Locale" htmlFor="subtitle-locale" error={subtitleForm.errors.locale}>
                                    <select
                                        id="subtitle-locale"
                                        value={subtitleForm.data.locale}
                                        onChange={(event) =>
                                            subtitleForm.setData('locale', event.target.value)
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="ar">ar</option>
                                        <option value="en">en</option>
                                        <option value="fr">fr</option>
                                    </select>
                                </Field>
                                <Field label="Label" htmlFor="subtitle-label" error={subtitleForm.errors.label}>
                                    <Input
                                        id="subtitle-label"
                                        value={subtitleForm.data.label}
                                        onChange={(event) =>
                                            subtitleForm.setData('label', event.target.value)
                                        }
                                    />
                                </Field>
                                <Field label="File (vtt/srt)" htmlFor="subtitle-file" error={subtitleForm.errors.file}>
                                    <Input
                                        id="subtitle-file"
                                        type="file"
                                        accept=".vtt,.srt,.txt"
                                        onChange={(event) =>
                                            subtitleForm.setData('file', event.target.files?.[0] ?? null)
                                        }
                                    />
                                </Field>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={subtitleForm.processing || video === null}
                                    title={video === null ? 'Add a video first.' : undefined}
                                >
                                    <Upload className="size-4" aria-hidden="true" />
                                    Upload
                                </Button>
                            </form>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Review approvals</CardTitle>
                            <CardDescription>
                                {approvedStages.size} of {REVIEW_STAGES.length} stages approved
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <ProgressBar
                                value={(approvedStages.size / REVIEW_STAGES.length) * 100}
                                tone={approvedStages.size === REVIEW_STAGES.length ? 'teal' : 'gold'}
                            />
                            <ul className="space-y-2 text-sm">
                                {REVIEW_STAGES.map((stage) => (
                                    <li key={stage} className="flex items-center gap-2">
                                        {approvedStages.has(stage) ? (
                                            <CheckCircle2 className="size-4 text-teal-600" aria-hidden="true" />
                                        ) : (
                                            <AlertCircle className="size-4 text-orange-500" aria-hidden="true" />
                                        )}
                                        <span className="capitalize">{stage}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {approvedStages.has(stage) ? 'Approved' : 'Pending'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            {reviews.length > 0 && (
                                <ul className="divide-y border-t text-xs">
                                    {reviews.map((review) => (
                                        <li key={review.id} className="space-y-1 py-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold capitalize">{review.stage}</span>
                                                <StatusBadge status={review.decision ?? 'pending'} />
                                                <span className="text-muted-foreground">
                                                    {review.decided_at ?? ''}
                                                </span>
                                            </div>
                                            {review.notes && (
                                                <p className="text-muted-foreground">{review.notes}</p>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <Button asChild variant="outline" size="sm">
                                <Link href="/admin/reviews">Open review queue</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Quizzes</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {quizzes.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No quiz attached yet.</p>
                            ) : (
                                quizzes.map((quiz) => (
                                    <Link
                                        key={quiz.id}
                                        href={`/admin/lessons/${lesson.id}/quiz`}
                                        className="flex items-center justify-between rounded-lg border p-3 text-sm hover:bg-muted/50"
                                    >
                                        <span className="font-semibold">{quiz.title ?? `Quiz #${quiz.id}`}</span>
                                        <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                            {quiz.questions} questions
                                            <StatusBadge status={quiz.status} />
                                        </span>
                                    </Link>
                                ))
                            )}
                            <Button asChild variant="outline" size="sm" className="mt-2">
                                <Link href={`/admin/lessons/${lesson.id}/quiz`}>
                                    {quizzes.length === 0 ? 'Create quiz' : 'Edit quiz'}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
