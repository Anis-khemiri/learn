import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ClipboardCheck,
    Clock3,
    Download,
    FileText,
    ListChecks,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoPlayer } from '@/components/lma/video-player';
import type { PlaybackData } from '@/components/lma/video-player';
import { cn } from '@/lib/utils';

type Objective = string | { text?: string | null; label?: string | null; text_ar?: string | null };

type Lesson = {
    id: number;
    title_ar: string | null;
    title: string | null;
    description_ar: string | null;
    objectives: Objective[];
    activity_instructions: string | null;
    duration_seconds: number;
    position: number;
    status: string;
    /** Full-vocalized Arabic narration/transcript, when exposed by the backend. */
    transcript?: string | null;
    narration_ar?: string | null;
};

type Attachment = {
    id: number;
    title: string;
    type: string;
    url: string | null;
};

type PageProps = {
    course: {
        id: number;
        slug: string;
        title_ar: string | null;
    };
    lesson: Lesson;
    video: PlaybackData | null;
    attachments: Attachment[];
    quiz: {
        id: number;
        title: string | null;
        questions: number;
    } | null;
    navigation: {
        previous: number | null;
        next: number | null;
    };
};

const objectiveText = (objective: Objective) => {
    if (typeof objective === 'string') return objective;
    return objective.text_ar ?? objective.text ?? objective.label ?? '';
};

export default function ChildLesson({ course, lesson, video, attachments, quiz, navigation }: PageProps) {
    const completed = lesson.status === 'completed';
    const transcript = lesson.transcript ?? lesson.narration_ar ?? lesson.description_ar;
    const minutes = lesson.duration_seconds > 0 ? Math.max(1, Math.round(lesson.duration_seconds / 60)) : null;

    const markComplete = () => {
        const position = Math.max(lesson.position, lesson.duration_seconds);
        router.post(
            `/learn/lessons/${lesson.id}/progress`,
            { position, watched: position, rate: 1 },
            {
                preserveScroll: true,
                onSuccess: () => router.reload({ only: ['lesson', 'navigation'] }),
            },
        );
    };

    return (
        <>
            <Head title={lesson.title_ar ?? lesson.title ?? 'درس'} />

            <div className="space-y-5">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <Button asChild variant="ghost" size="sm" className="mb-1">
                            <Link href={`/learn/courses/${course.slug}`}>
                                <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                                {course.title_ar ?? 'الكورس'}
                            </Link>
                        </Button>
                        <h1 className="arabic-text text-2xl font-extrabold text-teal-900 dark:text-teal-100 sm:text-3xl">
                            {lesson.title_ar ?? lesson.title ?? 'درس'}
                        </h1>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {minutes !== null && (
                                <span className="inline-flex items-center gap-1">
                                    <Clock3 className="size-3.5" aria-hidden="true" />
                                    {minutes} دقيقة
                                </span>
                            )}
                            {completed && (
                                <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                                    مكتمل
                                </span>
                            )}
                        </p>
                    </div>
                    <Button
                        size="lg"
                        className="min-h-12 rounded-2xl px-6"
                        disabled={completed}
                        onClick={markComplete}
                    >
                        <CheckCircle2 className="size-5" aria-hidden="true" />
                        {completed ? 'أكملتَ هذا الدرس' : 'أنهيتُ الدرس'}
                    </Button>
                </header>

                <VideoPlayer playback={video} title={lesson.title_ar ?? lesson.title} emptyLabel="الفيديو قيد الإعداد. عُد قريبًا!" />

                <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-5">
                        {transcript && (
                            <section aria-labelledby="transcript-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                                <h2 id="transcript-heading" className="mb-3 flex items-center gap-2 text-lg font-extrabold">
                                    <FileText className="size-5 text-teal-600" aria-hidden="true" />
                                    النص العربي المشكول
                                </h2>
                                <p className="arabic-text whitespace-pre-line text-lg leading-loose text-teal-950 dark:text-teal-50">
                                    {transcript}
                                </p>
                            </section>
                        )}

                        {lesson.objectives.length > 0 && (
                            <section aria-labelledby="objectives-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                                <h2 id="objectives-heading" className="mb-3 flex items-center gap-2 text-lg font-extrabold">
                                    <ListChecks className="size-5 text-teal-600" aria-hidden="true" />
                                    ماذا سنتعلم؟
                                </h2>
                                <ul className="space-y-2">
                                    {lesson.objectives.map((objective, index) => {
                                        const text = objectiveText(objective);
                                        if (!text) return null;
                                        return (
                                            <li key={index} className="arabic-text flex items-start gap-2 text-base leading-relaxed">
                                                <Sparkles className="mt-1 size-4 shrink-0 text-gold-500" aria-hidden="true" />
                                                <span>{text}</span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}

                        {lesson.activity_instructions && (
                            <section aria-labelledby="activity-heading" className="rounded-3xl border border-gold-200 bg-gold-50/70 p-5 dark:border-gold-900 dark:bg-gold-950/30">
                                <h2 id="activity-heading" className="mb-2 text-lg font-extrabold text-gold-900 dark:text-gold-100">
                                    نشاط صغير 🐣
                                </h2>
                                <p className="arabic-text text-base leading-loose">{lesson.activity_instructions}</p>
                            </section>
                        )}

                        {attachments.length > 0 && (
                            <section aria-labelledby="attachments-heading" className="rounded-3xl border bg-card p-5 shadow-sm">
                                <h2 id="attachments-heading" className="mb-3 text-lg font-extrabold">ملفات الدرس</h2>
                                <ul className="space-y-2">
                                    {attachments.map((attachment) => (
                                        <li key={attachment.id} className="flex min-h-12 items-center gap-2 rounded-xl bg-muted/50 p-3">
                                            <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                                            <span className="flex-1 text-sm font-semibold">{attachment.title}</span>
                                            {attachment.url ? (
                                                <a
                                                    href={attachment.url}
                                                    className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-bold text-teal-700 hover:bg-teal-50"
                                                >
                                                    <Download className="size-4" aria-hidden="true" />
                                                    تحميل
                                                </a>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">قيد الإعداد</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>

                    <aside className="space-y-4">
                        {quiz && (
                            <div className="rounded-3xl border-2 border-teal-100 bg-white p-5 shadow-sm dark:border-teal-900 dark:bg-card">
                                <span className="text-3xl" aria-hidden="true">🧠</span>
                                <h2 className="arabic-text mt-2 text-lg font-extrabold">{quiz.title ?? 'اختبار الدرس'}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">{quiz.questions} سؤالًا</p>
                                <Button asChild size="lg" className="mt-4 min-h-12 w-full rounded-2xl">
                                    <Link href={`/learn/quizzes/${quiz.id}`}>
                                        <ClipboardCheck className="size-5" aria-hidden="true" />
                                        ابدأ الاختبار
                                    </Link>
                                </Button>
                            </div>
                        )}

                        <nav className="rounded-3xl border bg-card p-4 shadow-sm" aria-label="تنقل الدروس">
                            <p className="mb-3 text-sm font-extrabold">الدرس التالي</p>
                            <div className="flex flex-wrap gap-2">
                                {navigation.previous !== null && (
                                    <Button asChild variant="outline" className={cn('min-h-11 rounded-xl', !navigation.next && 'w-full')}>
                                        <Link href={`/learn/courses/${course.slug}/lessons/${navigation.previous}`}>
                                            <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                                            السابق
                                        </Link>
                                    </Button>
                                )}
                                {navigation.next !== null && (
                                    <Button asChild className="min-h-11 flex-1 rounded-xl">
                                        <Link href={`/learn/courses/${course.slug}/lessons/${navigation.next}`}>
                                            التالي
                                            <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                                        </Link>
                                    </Button>
                                )}
                                {navigation.previous === null && navigation.next === null && (
                                    <p className="text-xs text-muted-foreground">هذا آخر درس في الكورس.</p>
                                )}
                            </div>
                        </nav>
                    </aside>
                </div>
            </div>
        </>
    );
}
