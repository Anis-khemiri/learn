<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Quiz;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminQuizController extends Controller
{
    public function edit(Lesson $lesson): Response
    {
        $this->authorize('update', $lesson->course);

        $quiz = $lesson->quizzes()->with(['translations', 'questions.translations', 'questions.answers.translations'])->first();

        return Inertia::render('admin/quizzes/edit', [
            'lesson' => [
                'id' => $lesson->id,
                'course_id' => $lesson->course_id,
                'title' => $lesson->translation('en')?->title,
                'title_ar' => $lesson->translation('ar')?->title,
            ],
            'quiz' => $quiz ? [
                'id' => $quiz->id,
                'passing_score' => $quiz->passing_score,
                'max_attempts' => $quiz->max_attempts,
                'time_limit_seconds' => $quiz->time_limit_seconds,
                'randomize' => $quiz->randomize,
                'status' => $quiz->status,
                'translations' => $quiz->translations->mapWithKeys(fn ($t) => [
                    $t->locale => ['title' => $t->title, 'instructions' => $t->instructions],
                ]),
                'questions' => $quiz->questions->map(fn (Question $question) => [
                    'id' => $question->id,
                    'type' => $question->type,
                    'points' => $question->points,
                    'prompt_ar' => $question->translation('ar')?->prompt,
                    'prompt_en' => $question->translation('en')?->prompt,
                    'explanation_ar' => $question->translation('ar')?->explanation,
                    'answers' => $question->answers->map(fn ($answer) => [
                        'id' => $answer->id,
                        'text_ar' => $answer->translation('ar')?->text,
                        'text_en' => $answer->translation('en')?->text,
                        'is_correct' => $answer->is_correct,
                        'match_key' => $answer->match_key,
                    ]),
                ]),
            ] : null,
            'types' => Quiz::TYPES,
        ]);
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $data = $request->validate([
            'passing_score' => ['required', 'integer', 'min:1', 'max:100'],
            'max_attempts' => ['required', 'integer', 'min:1', 'max:20'],
            'time_limit_seconds' => ['nullable', 'integer', 'min:30', 'max:3600'],
            'randomize' => ['boolean'],
            'status' => ['required', Rule::in(['draft', 'published', 'archived'])],
            'translations.ar.title' => ['required', 'string', 'max:255'],
            'translations.ar.instructions' => ['nullable', 'string', 'max:2000'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.en.instructions' => ['nullable', 'string', 'max:2000'],
            'questions' => ['required', 'array', 'min:1'],
            'questions.*.type' => ['required', Rule::in(Quiz::TYPES)],
            'questions.*.points' => ['required', 'integer', 'min:1', 'max:100'],
            'questions.*.prompt_ar' => ['required', 'string', 'max:2000'],
            'questions.*.prompt_en' => ['nullable', 'string', 'max:2000'],
            'questions.*.explanation_ar' => ['nullable', 'string', 'max:2000'],
            'questions.*.answers' => ['required', 'array', 'min:1'],
            'questions.*.answers.*.text_ar' => ['required', 'string', 'max:500'],
            'questions.*.answers.*.text_en' => ['nullable', 'string', 'max:500'],
            'questions.*.answers.*.is_correct' => ['boolean'],
            'questions.*.answers.*.match_key' => ['nullable', 'string', 'max:40'],
        ]);

        $quiz = DB::transaction(function () use ($lesson, $data) {
            $quiz = $lesson->quizzes()->firstOrCreate(
                ['quizable_type' => Lesson::class, 'quizable_id' => $lesson->id],
                ['status' => 'draft'],
            );

            $quiz->update([
                'passing_score' => $data['passing_score'],
                'max_attempts' => $data['max_attempts'],
                'time_limit_seconds' => $data['time_limit_seconds'] ?? null,
                'randomize' => (bool) ($data['randomize'] ?? false),
                'status' => $data['status'],
            ]);

            foreach ($data['translations'] as $locale => $values) {
                if (blank($values['title'] ?? null)) {
                    continue;
                }

                $quiz->translations()->updateOrCreate(
                    ['locale' => $locale],
                    ['title' => $values['title'], 'instructions' => $values['instructions'] ?? null],
                );
            }

            $keptQuestionIds = [];

            foreach (array_values($data['questions']) as $index => $row) {
                $question = $quiz->questions()->updateOrCreate(
                    ['id' => $row['id'] ?? null],
                    [
                        'type' => $row['type'],
                        'points' => $row['points'],
                        'sort_order' => $index,
                    ],
                );

                $keptQuestionIds[] = $question->id;

                $question->translations()->updateOrCreate(
                    ['locale' => 'ar'],
                    ['prompt' => $row['prompt_ar'], 'explanation' => $row['explanation_ar'] ?? null],
                );

                if (filled($row['prompt_en'] ?? null)) {
                    $question->translations()->updateOrCreate(
                        ['locale' => 'en'],
                        ['prompt' => $row['prompt_en'], 'explanation' => null],
                    );
                }

                $keptAnswerIds = [];

                foreach (array_values($row['answers']) as $answerIndex => $answerRow) {
                    $answer = $question->answers()->updateOrCreate(
                        ['id' => $answerRow['id'] ?? null],
                        [
                            'is_correct' => (bool) ($answerRow['is_correct'] ?? false),
                            'sort_order' => $answerIndex,
                            'match_key' => $answerRow['match_key'] ?? null,
                        ],
                    );

                    $keptAnswerIds[] = $answer->id;

                    $answer->translations()->updateOrCreate(['locale' => 'ar'], ['text' => $answerRow['text_ar']]);

                    if (filled($answerRow['text_en'] ?? null)) {
                        $answer->translations()->updateOrCreate(['locale' => 'en'], ['text' => $answerRow['text_en']]);
                    }
                }

                $question->answers()->whereNotIn('id', $keptAnswerIds)->delete();
            }

            $quiz->questions()->whereNotIn('id', $keptQuestionIds)->delete();

            return $quiz;
        });

        Audit::log('quiz.updated', $quiz);

        return back()->with('success', __('Quiz saved.'));
    }
}
