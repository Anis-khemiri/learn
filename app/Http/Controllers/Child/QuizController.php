<?php

namespace App\Http\Controllers\Child;

use App\Domain\Assessment\QuizGrader;
use App\Domain\Identity\ChildSession;
use App\Domain\Learning\AccessService;
use App\Domain\Learning\ProgressService;
use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function __construct(
        private readonly ChildSession $childSession,
        private readonly AccessService $access,
        private readonly QuizGrader $grader,
        private readonly ProgressService $progress,
    ) {}

    public function show(Quiz $quiz): Response|RedirectResponse
    {
        $child = $this->childSession->child();

        abort_unless($quiz->status === 'published' && $this->access->canAccessQuiz($child, $quiz), 403);

        $attempts = $child->quizAttempts()->where('quiz_id', $quiz->id)->count();

        if ($attempts >= $quiz->max_attempts) {
            $latest = $child->quizAttempts()->where('quiz_id', $quiz->id)->latest('attempt_no')->first();

            return $latest
                ? redirect()->route('learn.attempts.show', $latest)
                : back();
        }

        return Inertia::render('child/quiz', [
            'quiz' => $this->grader->clientPayload($quiz, 'ar'),
            'attempt' => [
                'number' => $attempts + 1,
                'remaining' => max(0, $quiz->max_attempts - $attempts),
            ],
            'course' => [
                'slug' => $this->access->courseForQuiz($quiz)?->slug,
                'title_ar' => $this->access->courseForQuiz($quiz)?->translation('ar')?->title,
            ],
        ]);
    }

    public function submit(Request $request, Quiz $quiz): RedirectResponse
    {
        $child = $this->childSession->child();

        abort_unless($quiz->status === 'published' && $this->access->canAccessQuiz($child, $quiz), 403);

        $data = $request->validate([
            'responses' => ['required', 'array'],
            'responses.*' => ['nullable'],
            'time_taken_seconds' => ['nullable', 'integer', 'min:0'],
        ]);

        $attempts = $child->quizAttempts()->where('quiz_id', $quiz->id)->count();

        if ($attempts >= $quiz->max_attempts) {
            return redirect()->route('learn.dashboard')->with('error', __('You have used all attempts for this quiz.'));
        }

        $result = $this->grader->grade($quiz, $data['responses']);

        $attempt = DB::transaction(function () use ($child, $quiz, $result, $data, $attempts) {
            $attempt = QuizAttempt::create([
                'quiz_id' => $quiz->id,
                'child_id' => $child->id,
                'attempt_no' => $attempts + 1,
                'status' => 'graded',
                'score' => $result['score'],
                'max_score' => $result['max'],
                'passed' => $result['passed'],
                'started_at' => now()->subSeconds((int) ($data['time_taken_seconds'] ?? 0)),
                'submitted_at' => now(),
                'time_taken_seconds' => (int) ($data['time_taken_seconds'] ?? 0),
            ]);

            foreach ($result['details'] as $detail) {
                $raw = $data['responses'][$detail['question_id']] ?? null;

                QuizResponse::create([
                    'quiz_attempt_id' => $attempt->id,
                    'question_id' => $detail['question_id'],
                    'answer_id' => is_numeric($raw) ? (int) $raw : null,
                    'response' => is_array($raw) ? $raw : (is_string($raw) ? ['text' => $raw] : null),
                    'is_correct' => $detail['is_correct'],
                    'points_awarded' => $detail['points_awarded'],
                ]);
            }

            return $attempt;
        });

        $this->progress->log($child, 'quiz_submitted', $quiz, [
            'score' => $result['score'],
            'max' => $result['max'],
            'passed' => $result['passed'],
        ]);

        if ($result['passed']) {
            $this->progress->award($child, 'first_quiz', fn () => true);
        }

        return redirect()
            ->route('learn.attempts.show', $attempt)
            ->with('success', $result['passed'] ? __('Well done!') : __('Keep going, you can try again.'));
    }

    public function result(QuizAttempt $attempt): Response
    {
        $child = $this->childSession->child();

        abort_unless($attempt->child_id === $child->id, 403);

        $attempt->load(['quiz.translations', 'quiz.questions.translations', 'quiz.questions.answers.translations', 'responses']);

        return Inertia::render('child/quiz-result', [
            'attempt' => [
                'id' => $attempt->id,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'percentage' => $attempt->percentage(),
                'passed' => $attempt->passed,
                'submitted_at' => $attempt->submitted_at?->toDateTimeString(),
            ],
            'quiz' => [
                'id' => $attempt->quiz->id,
                'title' => $attempt->quiz->translation('ar')?->title,
                'passing_score' => $attempt->quiz->passing_score,
                'max_attempts' => $attempt->quiz->max_attempts,
            ],
            'questions' => $attempt->quiz->questions->map(function ($question) use ($attempt) {
                $response = $attempt->responses->firstWhere('question_id', $question->id);

                return [
                    'id' => $question->id,
                    'prompt' => $question->translation('ar')?->prompt,
                    'explanation' => $question->translation('ar')?->explanation,
                    'is_correct' => (bool) $response?->is_correct,
                    'points' => $question->points,
                    'points_awarded' => (int) ($response?->points_awarded ?? 0),
                    'answers' => $question->answers->map(fn ($answer) => [
                        'id' => $answer->id,
                        'text' => $answer->translation('ar')?->text,
                        'is_correct' => $answer->is_correct,
                    ]),
                    'given' => $response?->answer_id,
                ];
            }),
            'course' => [
                'slug' => $this->access->courseForQuiz($attempt->quiz)?->slug,
            ],
        ]);
    }
}
