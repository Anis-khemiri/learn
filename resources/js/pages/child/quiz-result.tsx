import { Head, Link } from '@inertiajs/react';
import { Award, CheckCircle2, CircleX, Home, RotateCcw, Sparkles, Star, Trophy, XCircle } from 'lucide-react';
import { ProgressBar } from '@/components/lma/progress-bar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Answer = {
    id: number;
    text: string | null;
    is_correct: boolean;
};

type Question = {
    id: number;
    prompt: string | null;
    explanation: string | null;
    is_correct: boolean;
    points: number;
    points_awarded: number;
    answers: Answer[];
    given: number | null;
};

type PageProps = {
    attempt: {
        id: number;
        score: number;
        max_score: number;
        percentage: number;
        passed: boolean;
        submitted_at: string | null;
        /** Optional attempt counters; the grader's result payload may omit them. */
        number?: number;
        remaining?: number;
    };
    quiz: {
        id: number;
        title: string | null;
        passing_score: number;
        max_attempts: number;
    };
    questions: Question[];
    course: {
        slug: string | null;
    };
};

export default function QuizResult({ attempt, quiz, questions, course }: PageProps) {
    // The server enforces max attempts; offer a retry only when a remaining
    // attempt is known or when the quiz allows more than one attempt.
    const retryAllowed = attempt.remaining !== undefined
        ? attempt.remaining > 0
        : !attempt.passed && attempt.percentage < quiz.passing_score && quiz.max_attempts > (attempt.number ?? 1);

    return (
        <>
            <Head title="نتيجة الاختبار" />

            <div className="mx-auto max-w-3xl space-y-5">
                <header
                    className={cn(
                        'rounded-3xl border-2 p-6 text-center shadow-sm',
                        attempt.passed
                            ? 'border-teal-200 bg-gradient-to-l from-teal-50 to-white dark:border-teal-800 dark:from-teal-950/40 dark:to-card'
                            : 'border-gold-200 bg-gradient-to-l from-gold-50 to-white dark:border-gold-900 dark:from-gold-950/40 dark:to-card',
                    )}
                >
                    <span className="text-5xl" aria-hidden="true">{attempt.passed ? '🏆' : '🌱'}</span>
                    <h1 className="mt-3 text-2xl font-extrabold text-teal-900 dark:text-teal-100 sm:text-3xl">
                        {attempt.passed ? 'أحسنتَ! نجحتَ في الاختبار' : 'أحسنتَ المحاولة، حاول مرة أخرى'}
                    </h1>
                    <p className="arabic-text mt-2 text-sm text-muted-foreground">
                        {attempt.passed
                            ? 'عمل جميل، واصل تعلّمك بخطوة هادئة.'
                            : 'كل محاولة تعلّمك شيئًا جديدًا. راجع الإجابات ثم عد.'}
                    </p>
                    <div className="mx-auto mt-5 max-w-sm space-y-2">
                        <p className="flex items-center justify-center gap-2 font-display text-4xl font-extrabold tabular-nums text-teal-800 dark:text-teal-100">
                            {attempt.passed ? <Trophy className="size-8 text-gold-500" aria-hidden="true" /> : <Star className="size-8 text-gold-400" aria-hidden="true" />}
                            {attempt.score} / {attempt.max_score}
                        </p>
                        <p className="text-sm font-bold text-muted-foreground">
                            {attempt.percentage}% · علامة النجاح {quiz.passing_score}%
                        </p>
                        <ProgressBar value={attempt.percentage} tone={attempt.passed ? 'gold' : 'teal'} />
                    </div>
                    <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-teal-800 dark:bg-card dark:text-teal-100">
                        {attempt.passed ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <CircleX className="size-4" aria-hidden="true" />}
                        {attempt.passed ? 'ناجح' : 'لم يصل بعد إلى علامة النجاح'}
                    </p>
                </header>

                <section aria-labelledby="review-heading">
                    <h2 id="review-heading" className="mb-3 flex items-center gap-2 text-lg font-extrabold">
                        <Award className="size-5 text-teal-600" aria-hidden="true" />
                        راجع إجاباتك
                    </h2>
                    {questions.length === 0 ? (
                        <p className="rounded-2xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
                            لا توجد أسئلة للمراجعة.
                        </p>
                    ) : (
                        <ol className="space-y-3">
                            {questions.map((question, index) => (
                                <li key={question.id} className="rounded-3xl border bg-card p-5 shadow-sm">
                                    <div className="flex items-start gap-3">
                                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-extrabold text-teal-700 dark:bg-teal-950 dark:text-teal-100">
                                            {index + 1}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="arabic-text text-base font-bold leading-relaxed">{question.prompt ?? 'سؤال'}</p>
                                            <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                                                {question.points_awarded} من {question.points} نقطة
                                            </p>
                                        </div>
                                        <span aria-hidden="true" className="text-xl">
                                            {question.is_correct ? '✅' : '📘'}
                                        </span>
                                    </div>
                                    <ul className="mt-3 space-y-1.5">
                                        {question.answers.map((answer) => {
                                            const given = question.given === answer.id;
                                            const correct = answer.is_correct;
                                            return (
                                                <li
                                                    key={answer.id}
                                                    className={cn(
                                                        'flex items-center gap-2 rounded-xl px-3 py-2 text-sm',
                                                        correct
                                                            ? 'bg-teal-50 font-bold text-teal-900 dark:bg-teal-950 dark:text-teal-50'
                                                            : given && !correct
                                                                ? 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-100'
                                                                : 'bg-muted/40',
                                                    )}
                                                >
                                                    {correct ? (
                                                        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                                                    ) : given ? (
                                                        <XCircle className="size-4 shrink-0" aria-hidden="true" />
                                                    ) : (
                                                        <span className="size-4 shrink-0" aria-hidden="true" />
                                                    )}
                                                    <span className="arabic-text flex-1">{answer.text ?? 'إجابة'}</span>
                                                    {given && <span className="text-[11px] font-bold">إجابتك</span>}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    {question.explanation && (
                                        <p className="arabic-text mt-3 rounded-xl bg-gold-50 p-3 text-sm leading-relaxed text-gold-900 dark:bg-gold-950/30 dark:text-gold-100">
                                            <Sparkles className="me-1 inline size-4" aria-hidden="true" />
                                            {question.explanation}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <nav className="flex flex-wrap justify-center gap-3 rounded-3xl border bg-card p-5 shadow-sm" aria-label="ما التالي؟">
                    {retryAllowed && (
                        <Button asChild size="lg" className="min-h-12 rounded-2xl px-6">
                            <Link href={`/learn/quizzes/${quiz.id}`}>
                                <RotateCcw className="size-5" aria-hidden="true" />
                                حاول مرة أخرى
                            </Link>
                        </Button>
                    )}
                    {course.slug && (
                        <Button asChild variant="outline" size="lg" className="min-h-12 rounded-2xl px-6">
                            <Link href={`/learn/courses/${course.slug}`}>العودة إلى الكورس</Link>
                        </Button>
                    )}
                    <Button asChild variant="ghost" size="lg" className="min-h-12 rounded-2xl px-6">
                        <Link href="/learn">
                            <Home className="size-5" aria-hidden="true" />
                            الرئيسية
                        </Link>
                    </Button>
                </nav>
            </div>
        </>
    );
}
