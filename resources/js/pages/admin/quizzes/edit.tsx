import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { Field } from '@/components/lma/field';
import { StatusBadge } from '@/components/lma/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/lib/i18n';

type Answer = {
    id?: number;
    text_ar: string;
    text_en: string;
    is_correct: boolean;
    match_key: string;
};

type Question = {
    id?: number;
    type: string;
    points: string;
    prompt_ar: string;
    prompt_en: string;
    explanation_ar: string;
    answers: Answer[];
};

type Quiz = {
    id: number;
    passing_score: number;
    max_attempts: number;
    time_limit_seconds: number | null;
    randomize: boolean;
    status: string;
    translations: Partial<
        Record<'ar' | 'en', { title?: string | null; instructions?: string | null }>
    >;
    questions: Array<{
        id: number;
        type: string;
        points: number;
        prompt_ar: string | null;
        prompt_en: string | null;
        explanation_ar: string | null;
        answers: Array<{
            id: number;
            text_ar: string | null;
            text_en: string | null;
            is_correct: boolean;
            match_key: string | null;
        }>;
    }>;
};

type PageProps = {
    lesson: { id: number; course_id: number; title: string | null; title_ar: string | null };
    quiz: Quiz | null;
    types: string[];
};

type FormShape = {
    passing_score: string;
    max_attempts: string;
    time_limit_seconds: string;
    randomize: boolean;
    status: string;
    translations: Record<'ar' | 'en', { title: string; instructions: string }>;
    questions: Question[];
};

const textareaClass =
    'min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function blankAnswer(): Answer {
    return { text_ar: '', text_en: '', is_correct: false, match_key: '' };
}

function blankQuestion(type: string): Question {
    return {
        type,
        points: '1',
        prompt_ar: '',
        prompt_en: '',
        explanation_ar: '',
        answers: [blankAnswer()],
    };
}

function initialForm(quiz: Quiz | null, types: string[]): FormShape {
    const defaultType = types[0] ?? 'multiple_choice';
    return {
        passing_score: quiz ? String(quiz.passing_score) : '70',
        max_attempts: quiz ? String(quiz.max_attempts) : '3',
        time_limit_seconds:
            quiz?.time_limit_seconds !== null && quiz?.time_limit_seconds !== undefined
                ? String(quiz.time_limit_seconds)
                : '',
        randomize: quiz?.randomize ?? false,
        status: quiz?.status ?? 'draft',
        translations: {
            ar: {
                title: quiz?.translations?.ar?.title ?? '',
                instructions: quiz?.translations?.ar?.instructions ?? '',
            },
            en: {
                title: quiz?.translations?.en?.title ?? '',
                instructions: quiz?.translations?.en?.instructions ?? '',
            },
        },
        questions: quiz?.questions.length
            ? quiz.questions.map((question) => ({
                  id: question.id,
                  type: question.type,
                  points: String(question.points),
                  prompt_ar: question.prompt_ar ?? '',
                  prompt_en: question.prompt_en ?? '',
                  explanation_ar: question.explanation_ar ?? '',
                  answers: question.answers.map((answer) => ({
                      id: answer.id,
                      text_ar: answer.text_ar ?? '',
                      text_en: answer.text_en ?? '',
                      is_correct: answer.is_correct,
                      match_key: answer.match_key ?? '',
                  })),
              }))
            : [blankQuestion(defaultType)],
    };
}

export default function AdminQuizEdit({ lesson, quiz, types }: PageProps) {
    const { t } = useI18n();
    const form = useForm<FormShape>(() => initialForm(quiz, types));

    const errorFor = (key: string): string | undefined =>
        form.errors[key as keyof typeof form.errors];

    const patchQuestion = (index: number, patch: Partial<Question>) => {
        form.setData(
            'questions',
            form.data.questions.map((question, questionIndex) =>
                questionIndex === index ? { ...question, ...patch } : question,
            ),
        );
    };

    const patchAnswer = (questionIndex: number, answerIndex: number, patch: Partial<Answer>) => {
        form.setData(
            'questions',
            form.data.questions.map((question, qIndex) =>
                qIndex === questionIndex
                    ? {
                          ...question,
                          answers: question.answers.map((answer, aIndex) =>
                              aIndex === answerIndex ? { ...answer, ...patch } : answer,
                          ),
                      }
                    : question,
            ),
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(`/admin/lessons/${lesson.id}/quiz`, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Quiz editor | Admin" />

            <div className="space-y-6">
                <div>
                    <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/lessons/${lesson.id}/edit`}>
                            <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
                            {t('common.back')} to lesson
                        </Link>
                    </Button>
                    <h1 className="mt-1 text-2xl font-bold">{t('common.quiz')} editor</h1>
                    <p className="text-sm text-muted-foreground">
                        {lesson.title ?? lesson.title_ar ?? `Lesson #${lesson.id}`}
                    </p>
                    {quiz && (
                        <div className="mt-2">
                            <StatusBadge status={quiz.status} />
                        </div>
                    )}
                </div>

                <Alert>
                    <AlertCircle className="size-4" aria-hidden="true" />
                    <AlertTitle>Course publication is separate</AlertTitle>
                    <AlertDescription>
                        Saving a quiz does not publish the lesson or course. Course publication is
                        enforced by the server-side publication gate after video, tashkeel and
                        review requirements are met.
                    </AlertDescription>
                </Alert>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Quiz settings</CardTitle>
                            <CardDescription>
                                Arabic prompts and answers are canonical; English is optional.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                {(['ar', 'en'] as const).map((locale) => (
                                    <div key={locale} className="space-y-3 rounded-xl border p-4">
                                        <h3 className="font-semibold uppercase">
                                            {locale}
                                            {locale === 'ar' && (
                                                <span className="ms-2 text-xs font-normal normal-case text-teal-700 dark:text-teal-300">
                                                    Canonical · full tashkeel
                                                </span>
                                            )}
                                        </h3>
                                        <Field
                                            label="Title"
                                            htmlFor={`quiz-title-${locale}`}
                                            required
                                            error={errorFor(`translations.${locale}.title`)}
                                        >
                                            <Input
                                                id={`quiz-title-${locale}`}
                                                dir={locale === 'ar' ? 'rtl' : undefined}
                                                value={form.data.translations[locale].title}
                                                onChange={(event) =>
                                                    form.setData('translations', {
                                                        ...form.data.translations,
                                                        [locale]: {
                                                            ...form.data.translations[locale],
                                                            title: event.target.value,
                                                        },
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Instructions"
                                            htmlFor={`quiz-instructions-${locale}`}
                                            error={errorFor(`translations.${locale}.instructions`)}
                                        >
                                            <textarea
                                                id={`quiz-instructions-${locale}`}
                                                dir={locale === 'ar' ? 'rtl' : undefined}
                                                className={textareaClass}
                                                value={form.data.translations[locale].instructions}
                                                onChange={(event) =>
                                                    form.setData('translations', {
                                                        ...form.data.translations,
                                                        [locale]: {
                                                            ...form.data.translations[locale],
                                                            instructions: event.target.value,
                                                        },
                                                    })
                                                }
                                            />
                                        </Field>
                                    </div>
                                ))}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Field
                                    label="Passing score (%)"
                                    htmlFor="quiz-passing"
                                    required
                                    error={errorFor('passing_score')}
                                >
                                    <Input
                                        id="quiz-passing"
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={form.data.passing_score}
                                        onChange={(event) =>
                                            form.setData('passing_score', event.target.value)
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Max attempts"
                                    htmlFor="quiz-attempts"
                                    required
                                    error={errorFor('max_attempts')}
                                >
                                    <Input
                                        id="quiz-attempts"
                                        type="number"
                                        min={1}
                                        max={20}
                                        value={form.data.max_attempts}
                                        onChange={(event) =>
                                            form.setData('max_attempts', event.target.value)
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Time limit (seconds)"
                                    htmlFor="quiz-time"
                                    error={errorFor('time_limit_seconds')}
                                >
                                    <Input
                                        id="quiz-time"
                                        type="number"
                                        min={30}
                                        max={3600}
                                        value={form.data.time_limit_seconds}
                                        onChange={(event) =>
                                            form.setData('time_limit_seconds', event.target.value)
                                        }
                                    />
                                </Field>
                                <Field label="Status" htmlFor="quiz-status" required error={errorFor('status')}>
                                    <select
                                        id="quiz-status"
                                        value={form.data.status}
                                        onChange={(event) => form.setData('status', event.target.value)}
                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="published">Published</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </Field>
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    className="size-4 rounded border-input"
                                    checked={form.data.randomize}
                                    onChange={(event) => form.setData('randomize', event.target.checked)}
                                />
                                Randomize question order
                            </label>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Questions</CardTitle>
                            <CardDescription>
                                At least one question with at least one answer is required.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {errorFor('questions') && (
                                <p role="alert" className="text-xs font-medium text-red-600">
                                    {errorFor('questions')}
                                </p>
                            )}
                            {form.data.questions.map((question, questionIndex) => (
                                <section
                                    key={question.id ?? `new-${questionIndex}`}
                                    className="space-y-4 rounded-xl border p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-semibold">Question {questionIndex + 1}</h3>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            disabled={form.data.questions.length === 1}
                                            onClick={() =>
                                                form.setData(
                                                    'questions',
                                                    form.data.questions.filter(
                                                        (_, index) => index !== questionIndex,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 className="size-4" aria-hidden="true" />
                                            {t('common.remove')}
                                        </Button>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field
                                            label="Type"
                                            htmlFor={`question-type-${questionIndex}`}
                                            error={errorFor(`questions.${questionIndex}.type`)}
                                        >
                                            <select
                                                id={`question-type-${questionIndex}`}
                                                value={question.type}
                                                onChange={(event) =>
                                                    patchQuestion(questionIndex, {
                                                        type: event.target.value,
                                                    })
                                                }
                                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            >
                                                {types.map((type) => (
                                                    <option key={type} value={type}>
                                                        {type.replaceAll('_', ' ')}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                        <Field
                                            label="Points"
                                            htmlFor={`question-points-${questionIndex}`}
                                            error={errorFor(`questions.${questionIndex}.points`)}
                                        >
                                            <Input
                                                id={`question-points-${questionIndex}`}
                                                type="number"
                                                min={1}
                                                max={100}
                                                value={question.points}
                                                onChange={(event) =>
                                                    patchQuestion(questionIndex, {
                                                        points: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <Field
                                            label="Prompt (AR)"
                                            htmlFor={`question-prompt-ar-${questionIndex}`}
                                            required
                                            error={errorFor(`questions.${questionIndex}.prompt_ar`)}
                                        >
                                            <textarea
                                                id={`question-prompt-ar-${questionIndex}`}
                                                dir="rtl"
                                                className={textareaClass}
                                                value={question.prompt_ar}
                                                onChange={(event) =>
                                                    patchQuestion(questionIndex, {
                                                        prompt_ar: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field
                                            label="Prompt (EN)"
                                            htmlFor={`question-prompt-en-${questionIndex}`}
                                            error={errorFor(`questions.${questionIndex}.prompt_en`)}
                                        >
                                            <textarea
                                                id={`question-prompt-en-${questionIndex}`}
                                                className={textareaClass}
                                                value={question.prompt_en}
                                                onChange={(event) =>
                                                    patchQuestion(questionIndex, {
                                                        prompt_en: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>
                                    </div>

                                    <Field
                                        label="Explanation (AR)"
                                        htmlFor={`question-explanation-${questionIndex}`}
                                        error={errorFor(`questions.${questionIndex}.explanation_ar`)}
                                    >
                                        <textarea
                                            id={`question-explanation-${questionIndex}`}
                                            dir="rtl"
                                            className={textareaClass}
                                            value={question.explanation_ar}
                                            onChange={(event) =>
                                                patchQuestion(questionIndex, {
                                                    explanation_ar: event.target.value,
                                                })
                                            }
                                        />
                                    </Field>

                                    <div className="space-y-3 border-t pt-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h4 className="text-sm font-semibold">Answers</h4>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    patchQuestion(questionIndex, {
                                                        answers: [...question.answers, blankAnswer()],
                                                    })
                                                }
                                            >
                                                <Plus className="size-4" aria-hidden="true" />
                                                {t('common.add')} answer
                                            </Button>
                                        </div>
                                        {errorFor(`questions.${questionIndex}.answers`) && (
                                            <p role="alert" className="text-xs font-medium text-red-600">
                                                {errorFor(`questions.${questionIndex}.answers`)}
                                            </p>
                                        )}
                                        {question.answers.map((answer, answerIndex) => (
                                            <div
                                                key={answer.id ?? `new-${answerIndex}`}
                                                className="grid gap-3 rounded-lg bg-muted/30 p-3 sm:grid-cols-2 lg:grid-cols-4"
                                            >
                                                <Field
                                                    label="Answer (AR)"
                                                    htmlFor={`answer-ar-${questionIndex}-${answerIndex}`}
                                                    required
                                                    error={errorFor(
                                                        `questions.${questionIndex}.answers.${answerIndex}.text_ar`,
                                                    )}
                                                >
                                                    <Input
                                                        id={`answer-ar-${questionIndex}-${answerIndex}`}
                                                        dir="rtl"
                                                        value={answer.text_ar}
                                                        onChange={(event) =>
                                                            patchAnswer(questionIndex, answerIndex, {
                                                                text_ar: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                                <Field
                                                    label="Answer (EN)"
                                                    htmlFor={`answer-en-${questionIndex}-${answerIndex}`}
                                                    error={errorFor(
                                                        `questions.${questionIndex}.answers.${answerIndex}.text_en`,
                                                    )}
                                                >
                                                    <Input
                                                        id={`answer-en-${questionIndex}-${answerIndex}`}
                                                        value={answer.text_en}
                                                        onChange={(event) =>
                                                            patchAnswer(questionIndex, answerIndex, {
                                                                text_en: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                                <Field
                                                    label="Match key"
                                                    htmlFor={`answer-key-${questionIndex}-${answerIndex}`}
                                                    error={errorFor(
                                                        `questions.${questionIndex}.answers.${answerIndex}.match_key`,
                                                    )}
                                                >
                                                    <Input
                                                        id={`answer-key-${questionIndex}-${answerIndex}`}
                                                        value={answer.match_key}
                                                        onChange={(event) =>
                                                            patchAnswer(questionIndex, answerIndex, {
                                                                match_key: event.target.value,
                                                            })
                                                        }
                                                    />
                                                </Field>
                                                <div className="flex flex-wrap items-center gap-3 self-end">
                                                    <label className="flex items-center gap-2 text-xs">
                                                        <input
                                                            type="checkbox"
                                                            className="size-4 rounded border-input"
                                                            checked={answer.is_correct}
                                                            onChange={(event) =>
                                                                patchAnswer(questionIndex, answerIndex, {
                                                                    is_correct: event.target.checked,
                                                                })
                                                            }
                                                        />
                                                        Correct
                                                    </label>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        disabled={question.answers.length === 1}
                                                        onClick={() =>
                                                            patchQuestion(questionIndex, {
                                                                answers: question.answers.filter(
                                                                    (_, index) =>
                                                                        index !== answerIndex,
                                                                ),
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="size-4" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ))}

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    form.setData('questions', [
                                        ...form.data.questions,
                                        blankQuestion(types[0] ?? 'multiple_choice'),
                                    ])
                                }
                            >
                                <Plus className="size-4" aria-hidden="true" />
                                {t('common.add')} question
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? t('common.saving') : t('common.save')} quiz
                        </Button>
                        <Button asChild variant="ghost" type="button">
                            <Link href={`/admin/lessons/${lesson.id}/edit`}>{t('common.cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
