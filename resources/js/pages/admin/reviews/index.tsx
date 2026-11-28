import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { EmptyState } from '@/components/lma/empty-state';
import { Pagination } from '@/components/lma/pagination';
import { ProgressBar } from '@/components/lma/progress-bar';
import { StatusBadge } from '@/components/lma/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/lib/i18n';
import type { Paginated } from '@/types/shared';

type Decision = 'approved' | 'changes_requested' | 'rejected';

type Review = {
    id: number;
    stage: string;
    decision: string | null;
    reviewer: string | null;
    notes: string | null;
    decided_at: string | null;
};

type LessonRow = {
    id: number;
    title: string | null;
    title_ar: string | null;
    course: string | null;
    status: string;
    updated_at: string | null;
    reviews: Review[];
};

type PageProps = {
    lessons: Paginated<LessonRow>;
    stages: string[];
    can: { linguistic: boolean; islamic: boolean; educational: boolean; publish: boolean };
};

const textareaClass =
    'min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function ReviewDecision({ review }: { review: Review }) {
    const { t } = useI18n();
    const form = useForm<{ decision: Decision | ''; notes: string }>({
        decision: '',
        notes: '',
    });

    const decide = (decision: Decision) => {
        form.transform((data) => ({ ...data, decision }));
        form.post(`/admin/reviews/${review.id}/decide`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <div className="rounded-lg border bg-muted/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold capitalize">{review.stage}</span>
                    <StatusBadge status={review.decision ?? 'pending'} />
                    {review.reviewer && (
                        <span className="text-xs text-muted-foreground">by {review.reviewer}</span>
                    )}
                    {review.decided_at && (
                        <span className="text-xs text-muted-foreground">{review.decided_at}</span>
                    )}
                </div>
            </div>

            {review.notes && (
                <p className="mt-2 text-xs text-muted-foreground" dir="auto">
                    {review.notes}
                </p>
            )}

            <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div>
                    <label
                        htmlFor={`review-notes-${review.id}`}
                        className="mb-1 block text-xs font-semibold"
                    >
                        Review notes
                    </label>
                    <textarea
                        id={`review-notes-${review.id}`}
                        className={textareaClass}
                        value={form.data.notes}
                        onChange={(event) => form.setData('notes', event.target.value)}
                        placeholder="Optional guidance for the content author"
                    />
                    {form.errors.notes && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                            {form.errors.notes}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-1">
                    <Button
                        type="button"
                        size="sm"
                        disabled={form.processing}
                        onClick={() => decide('approved')}
                    >
                        {t('common.approved')}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={form.processing}
                        onClick={() => decide('changes_requested')}
                    >
                        Request changes
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={form.processing}
                        onClick={() => decide('rejected')}
                    >
                        {t('status.rejected')}
                    </Button>
                </div>
            </div>
            {form.errors.decision && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {form.errors.decision}
                </p>
            )}
        </div>
    );
}

export default function AdminReviewsIndex({ lessons, stages, can }: PageProps) {
    const { t } = useI18n();

    return (
        <>
            <Head title="Content reviews | Admin" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Content reviews</h1>
                    <p className="text-sm text-muted-foreground">
                        Lessons awaiting linguistic, Islamic and educational approval.
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {can.publish
                            ? 'You have course publish access; publication still requires every review stage to be approved.'
                            : 'You can record review decisions; course publishing requires separate permission.'}
                    </p>
                </div>

                {lessons.data.length === 0 ? (
                    <EmptyState
                        icon={ClipboardCheck}
                        title="Nothing awaiting review"
                        description="Lessons in draft, review or approved state will appear here."
                    />
                ) : (
                    <div className="space-y-4">
                        {lessons.data.map((lesson) => {
                            const approved = new Set(
                                lesson.reviews
                                    .filter((review) => review.decision === 'approved')
                                    .map((review) => review.stage),
                            );
                            const approvedCount = stages.filter((stage) => approved.has(stage)).length;

                            return (
                                <Card key={lesson.id}>
                                    <CardHeader className="pb-3">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <CardTitle className="text-base">
                                                    {lesson.title ?? lesson.title_ar ?? `Lesson #${lesson.id}`}
                                                </CardTitle>
                                                <CardDescription>
                                                    {lesson.course ?? '—'} · updated {lesson.updated_at ?? '—'}
                                                </CardDescription>
                                                <p className="text-xs text-muted-foreground" dir="rtl">
                                                    {lesson.title_ar ?? '—'}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <StatusBadge status={lesson.status} />
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={`/admin/lessons/${lesson.id}/edit`}>
                                                        {t('common.view')} lesson
                                                    </Link>
                                                </Button>
                                                <Button asChild variant="ghost" size="sm">
                                                    <Link href={`/admin/lessons/${lesson.id}/quiz`}>
                                                        {t('common.quiz')}
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-2 pt-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span>Stage approvals</span>
                                                <span className="tabular-nums">
                                                    {approvedCount}/{stages.length}
                                                </span>
                                            </div>
                                            <ProgressBar
                                                value={
                                                    stages.length === 0
                                                        ? 0
                                                        : (approvedCount / stages.length) * 100
                                                }
                                                tone={
                                                    approvedCount === stages.length ? 'teal' : 'gold'
                                                }
                                            />
                                            <div className="flex flex-wrap gap-3 text-xs">
                                                {stages.map((stage) => (
                                                    <span
                                                        key={stage}
                                                        className="inline-flex items-center gap-1 capitalize"
                                                    >
                                                        {approved.has(stage) ? (
                                                            <CheckCircle2 className="size-3 text-teal-600" aria-hidden="true" />
                                                        ) : (
                                                            <AlertCircle className="size-3 text-orange-500" aria-hidden="true" />
                                                        )}
                                                        {stage}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {lesson.reviews.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">
                                                No review records have been created for this lesson.
                                            </p>
                                        ) : (
                                            lesson.reviews.map((review) => {
                                                const permissionKey = review.stage as keyof typeof can;
                                                const allowed =
                                                    permissionKey in can
                                                        ? can[permissionKey]
                                                        : false;

                                                return allowed ? (
                                                    <ReviewDecision key={review.id} review={review} />
                                                ) : (
                                                    <div
                                                        key={review.id}
                                                        className="rounded-lg border p-3 text-xs text-muted-foreground"
                                                    >
                                                        <span className="font-semibold capitalize">
                                                            {review.stage}
                                                        </span>{' '}
                                                        ·{' '}
                                                        <StatusBadge status={review.decision ?? 'pending'} />
                                                        {' · '}You do not have permission to decide this
                                                        stage.
                                                    </div>
                                                );
                                            })
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                <Pagination page={lessons} />
            </div>
        </>
    );
}
