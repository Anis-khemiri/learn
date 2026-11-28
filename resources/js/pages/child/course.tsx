import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Circle, ClipboardCheck, Clock3, LockKeyhole, PlayCircle, Trophy } from 'lucide-react';
import { ProgressBar } from '@/components/lma/progress-bar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Lesson = {
    id: number;
    title_ar: string | null;
    title: string | null;
    duration_seconds: number;
    status: string;
    position: number;
    quiz_id: number | null;
    /** Optional sequencing flag; when true the lesson cannot be opened yet. */
    locked?: boolean;
};

type Section = {
    id: number;
    title_ar: string | null;
    title: string | null;
    lessons: Lesson[];
};

type Course = {
    id: number;
    slug: string;
    title_ar: string | null;
    title: string | null;
    description: string | null;
};

type PageProps = {
    course: Course;
    sections: Section[];
};

const formatDuration = (seconds: number) => {
    if (seconds <= 0) return '';
    const minutes = Math.max(1, Math.round(seconds / 60));
    return `${minutes} د`;
};

export default function ChildCourse({ course, sections }: PageProps) {
    const lessons = sections.flatMap((section) => section.lessons);
    const completed = lessons.filter((lesson) => lesson.status === 'completed').length;
    const percent = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;

    return (
        <>
            <Head title={course.title_ar ?? course.title ?? 'كورس'} />

            <div className="space-y-6">
                <header className="rounded-3xl border-2 border-teal-100 bg-white/80 p-5 shadow-sm dark:border-teal-900 dark:bg-card/80">
                    <Button asChild variant="ghost" size="sm" className="mb-2">
                        <Link href="/learn">
                            <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                            الرئيسية
                        </Link>
                    </Button>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <h1 className="arabic-text text-2xl font-extrabold text-teal-900 dark:text-teal-100 sm:text-3xl">
                                {course.title_ar ?? course.title ?? 'كورس'}
                            </h1>
                            {course.description && (
                                <p className="arabic-text mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                    {course.description}
                                </p>
                            )}
                        </div>
                        <div className="shrink-0 rounded-2xl bg-teal-50 px-4 py-3 text-center dark:bg-teal-950">
                            <p className="text-xs font-bold text-teal-700 dark:text-teal-200">{completed} من {lessons.length} درسًا</p>
                            <p className="font-display text-2xl font-extrabold text-teal-800 dark:text-teal-100">{percent}%</p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <ProgressBar value={percent} tone={percent === 100 ? 'gold' : 'teal'} />
                    </div>
                    {percent === 100 && lessons.length > 0 && (
                        <p className="mt-3 flex items-center gap-2 text-sm font-bold text-gold-700 dark:text-gold-200">
                            <Trophy className="size-5" aria-hidden="true" />
                            أكملتَ الكورس كاملًا! مبروك 🎉
                        </p>
                    )}
                </header>

                {sections.length === 0 ? (
                    <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
                        دروس هذا الكورس قيد الإعداد.
                    </p>
                ) : (
                    <div className="space-y-5">
                        {sections.map((section, sectionIndex) => (
                            <section
                                key={section.id}
                                aria-labelledby={`section-${section.id}`}
                                className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
                            >
                                <div className="mb-3 flex items-center gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-sm font-extrabold text-teal-700 dark:bg-teal-950 dark:text-teal-200">
                                        {sectionIndex + 1}
                                    </span>
                                    <h2 id={`section-${section.id}`} className="arabic-text text-lg font-extrabold">
                                        {section.title_ar ?? section.title ?? 'وحدة'}
                                    </h2>
                                </div>

                                <ul className="space-y-2">
                                    {section.lessons.map((lesson) => {
                                        const done = lesson.status === 'completed';
                                        const inProgress = lesson.status === 'in_progress';
                                        const locked = lesson.locked === true;
                                        const lessonHref = `/learn/courses/${course.slug}/lessons/${lesson.id}`;

                                        return (
                                            <li key={lesson.id}>
                                                <div
                                                    className={cn(
                                                        'flex min-h-16 flex-wrap items-center gap-3 rounded-2xl border p-3 transition-colors',
                                                        done
                                                            ? 'border-teal-100 bg-teal-50/60 dark:border-teal-900 dark:bg-teal-950/40'
                                                            : 'hover:bg-muted/50',
                                                        locked && 'opacity-60',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'grid size-10 shrink-0 place-items-center rounded-full',
                                                            done ? 'bg-teal-600 text-white' : 'bg-muted text-muted-foreground',
                                                        )}
                                                        aria-hidden="true"
                                                    >
                                                        {done ? <CheckCircle2 className="size-5" /> : locked ? <LockKeyhole className="size-5" /> : inProgress ? <PlayCircle className="size-5" /> : <Circle className="size-5" />}
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="arabic-text truncate font-bold">
                                                            {lesson.title_ar ?? lesson.title ?? 'درس'}
                                                        </p>
                                                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                                            {formatDuration(lesson.duration_seconds) && (
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Clock3 className="size-3" aria-hidden="true" />
                                                                    {formatDuration(lesson.duration_seconds)}
                                                                </span>
                                                            )}
                                                            {done && <span className="font-bold text-teal-700">مكتمل ✓</span>}
                                                            {inProgress && !done && <span className="font-bold text-sky-700">بدأته</span>}
                                                            {locked && <span className="font-bold">مغلق</span>}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {lesson.quiz_id !== null && (
                                                            <Button asChild variant="ghost" size="sm" className="min-h-11 rounded-xl">
                                                                <Link href={`/learn/quizzes/${lesson.quiz_id}`}>
                                                                    <ClipboardCheck className="size-4" aria-hidden="true" />
                                                                    اختبار
                                                                </Link>
                                                            </Button>
                                                        )}
                                                        {locked ? (
                                                            <span className="grid size-11 place-items-center rounded-xl bg-muted" aria-label="مغلق">
                                                                <LockKeyhole className="size-5 text-muted-foreground" aria-hidden="true" />
                                                            </span>
                                                        ) : (
                                                            <Button asChild size="sm" className="min-h-11 rounded-xl px-4">
                                                                <Link href={lessonHref}>
                                                                    {done ? 'راجع' : inProgress ? 'تابع' : 'ابدأ'}
                                                                </Link>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
