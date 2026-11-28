import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Check, Clock3, Brain, GripVertical, Sparkles } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Answer = {
    id: number;
    text: string | null;
    /** Only present for matching questions; never contains correctness. */
    match_key?: string | null;
    media?: string | null;
};

type Question = {
    id: number;
    type: string;
    points: number;
    prompt: string | null;
    media: string | null;
    answers: Answer[];
};

type Quiz = {
    id: number;
    title: string | null;
    instructions: string | null;
    passing_score: number;
    max_attempts: number;
    time_limit_seconds: number | null;
    questions: Question[];
};

type ResponseValue = string | string[] | Record<string, string>;
type Responses = Record<string, ResponseValue | undefined>;

type PageProps = {
    quiz: Quiz;
    attempt: {
        number: number;
        remaining: number;
    };
    course: {
        slug: string | null;
        title_ar: string | null;
    };
};

const selectClass =
    'border-input flex h-11 min-w-32 rounded-xl border bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50';

export default function ChildQuiz({ quiz, attempt, course }: PageProps) {
    const startedAt = useRef(Date.now());
    const form = useForm<{ responses: Responses; time_taken_seconds: number }>({
        responses: {},
        time_taken_seconds: 0,
    });

    const setResponse = (questionId: number, value: ResponseValue) => {
        form.setData('responses', { ...form.data.responses, [String(questionId)]: value });
    };

    const responses = form.data.responses;

    const moveOrder = (question: Question, index: number, direction: -1 | 1) => {
        const current = Array.isArray(responses[question.id])
            ? [...(responses[question.id] as string[])]
            : question.answers.map((answer) => String(answer.id));
        const target = index + direction;
        if (target < 0 || target >= current.length) return;
        [current[index], current[target]] = [current[target]!, current[index]!];
        setResponse(question.id, current);
    };

    const submit = () => {
        form.setData('time_taken_seconds', Math.max(0, Math.round((Date.now() - startedAt.current) / 1000)));
        form.post(`/learn/quizzes/${quiz.id}/submit`, { preserveScroll: true });
    };

    const renderQuestion = (question: Question, index: number) => {
        const value = responses[question.id];

        if (question.type === 'fill_blank') {
            return (
                <Input
                    aria-label={`إجابة السؤال ${index + 1}`}
                    value={typeof value === 'string' ? value : ''}
                    onChange={(event) => setResponse(question.id, event.target.value)}
                    className="min-h-12 rounded-xl text-base"
                    dir="rtl"
                />
            );
        }

        if (question.type === 'matching') {
            const keys = [...new Set(question.answers.map((answer) => answer.match_key).filter((key): key is string => Boolean(key)))];
            const values = value && !Array.isArray(value) && typeof value === 'object' ? (value as Record<string, string>) : {};
            return (
                <div className="space-y-2">
                    {question.answers.map((answer) => (
                        <div key={answer.id} className="flex min-h-14 flex-wrap items-center gap-3 rounded-xl bg-muted/40 p-3">
                            <span className="arabic-text flex-1 text-base font-semibold">{answer.text ?? 'خيار'}</span>
                            <select
                                aria-label={`اختر مطابقًا لـ ${answer.text ?? 'خيار'}`}
                                className={selectClass}
                                value={values[String(answer.id)] ?? ''}
                                onChange={(event) =>
                                    setResponse(question.id, { ...values, [String(answer.id)]: event.target.value })
                                }
                            >
                                <option value="">—</option>
                                {keys.map((key) => (
                                    <option key={key} value={key}>{key}</option>
                                ))}
                            </select>
                        </div>
                    ))}
                </div>
            );
        }

        if (question.type === 'ordering') {
            const order = Array.isArray(value)
                ? value
                : question.answers.map((answer) => String(answer.id));
            const byId = new Map(question.answers.map((answer) => [String(answer.id), answer]));
            return (
                <ol className="space-y-2">
                    {order.map((id, position) => (
                        <li key={id} className="flex min-h-14 items-center gap-3 rounded-xl border bg-card p-3">
                            <GripVertical className="size-5 text-muted-foreground" aria-hidden="true" />
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-extrabold text-teal-700">
                                {position + 1}
                            </span>
                            <span className="arabic-text flex-1 font-semibold">{byId.get(id)?.text ?? id}</span>
                            <Button type="button" variant="outline" size="sm" onClick={() => moveOrder(question, position, -1)} aria-label="تحريك للأعلى">
                                ↑
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => moveOrder(question, position, 1)} aria-label="تحريك للأسفل">
                                ↓
                            </Button>
                        </li>
                    ))}
                </ol>
            );
        }

        return (
            <div className="grid gap-2 sm:grid-cols-2">
                {question.answers.map((answer) => {
                    const selected = value === String(answer.id);
                    return (
                        <label
                            key={answer.id}
                            className={cn(
                                'flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition-colors',
                                selected
                                    ? 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-50'
                                    : 'hover:bg-muted/50',
                            )}
                        >
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                value={answer.id}
                                checked={selected}
                                onChange={() => setResponse(question.id, String(answer.id))}
                                className="size-5 accent-teal-600"
                            />
                            {answer.media && (
                                <img src={answer.media} alt="" loading="lazy" className="size-12 rounded-lg object-cover" />
                            )}
                            <span className="arabic-text text-base font-semibold">{answer.text ?? 'خيار'}</span>
                            {selected && <Check className="ms-auto size-5 text-teal-600" aria-hidden="true" />}
                        </label>
                    );
                })}
            </div>
        );
    };

    return (
        <>
            <Head title={quiz.title ?? 'اختبار'} />

            <div className="mx-auto max-w-3xl space-y-5">
                <header className="rounded-3xl border-2 border-teal-100 bg-white/80 p-5 shadow-sm dark:border-teal-900 dark:bg-card/80">
                    <Button asChild variant="ghost" size="sm" className="mb-2">
                        <Link href={course.slug ? `/learn/courses/${course.slug}` : '/learn'}>
                            <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
                            {course.title_ar ?? 'العودة'}
                        </Link>
                    </Button>
                    <h1 className="arabic-text flex items-center gap-2 text-2xl font-extrabold text-teal-900 dark:text-teal-100">
                        <Brain className="size-7" aria-hidden="true" />
                        {quiz.title ?? 'اختبار'}
                    </h1>
                    {quiz.instructions && (
                        <p className="arabic-text mt-2 text-sm leading-relaxed text-muted-foreground">{quiz.instructions}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                        <span className="rounded-full bg-teal-50 px-3 py-1.5 text-teal-800 dark:bg-teal-950 dark:text-teal-100">
                            المحاولة رقم {attempt.number}
                        </span>
                        <span className="rounded-full bg-gold-50 px-3 py-1.5 text-gold-800 dark:bg-gold-950/40 dark:text-gold-100">
                            {attempt.remaining} محاولة متبقية
                        </span>
                        <span className="rounded-full bg-sky-50 px-3 py-1.5 text-sky-800 dark:bg-sky-950 dark:text-sky-100">
                            علامة النجاح: {quiz.passing_score}%
                        </span>
                        {quiz.time_limit_seconds !== null && quiz.time_limit_seconds > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1.5">
                                <Clock3 className="size-3.5" aria-hidden="true" />
                                {quiz.time_limit_seconds} ثانية
                            </span>
                        )}
                    </div>
                </header>

                <ol className="space-y-4">
                    {quiz.questions.map((question, index) => (
                        <li key={question.id} className="rounded-3xl border bg-card p-5 shadow-sm">
                            <div className="mb-4 flex items-start gap-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-600 text-sm font-extrabold text-white">
                                    {index + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="arabic-text text-lg font-bold leading-relaxed text-teal-950 dark:text-teal-50">
                                        {question.prompt ?? 'سؤال'}
                                    </p>
                                    <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                                        {question.points} نقطة
                                    </p>
                                </div>
                            </div>
                            {question.media && (
                                <img src={question.media} alt="" className="mb-4 max-h-64 rounded-xl object-contain" />
                            )}
                            {renderQuestion(question, index)}
                        </li>
                    ))}
                </ol>

                <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Sparkles className="size-5 text-gold-500" aria-hidden="true" />
                        أجب بصدق ولا تستعجل — بالتوفيق!
                    </p>
                    <Button
                        size="lg"
                        className="min-h-12 rounded-2xl px-6"
                        disabled={form.processing || quiz.questions.length === 0}
                        onClick={submit}
                    >
                        {form.processing ? 'جارٍ الإرسال…' : 'أرسل إجاباتي'}
                    </Button>
                </div>
            </div>
        </>
    );
}
