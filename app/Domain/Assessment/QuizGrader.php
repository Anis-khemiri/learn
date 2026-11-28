<?php

namespace App\Domain\Assessment;

use App\Models\Answer;
use App\Models\Question;
use App\Models\Quiz;
use App\Support\Arabic;

final class QuizGrader
{
    /**
     * Grade a submitted quiz entirely on the server.
     *
     * @param  array<int|string, mixed>  $responses  question_id => client response
     * @return array{score:int, max:int, passed:bool, details:array<int, array<string, mixed>>}
     */
    public function grade(Quiz $quiz, array $responses): array
    {
        $quiz->loadMissing(['questions.answers.translations', 'questions.translations']);

        $score = 0;
        $max = 0;
        $details = [];

        foreach ($quiz->questions as $question) {
            $max += $question->points;
            $response = $responses[$question->id] ?? null;
            $isCorrect = $this->isCorrect($question, $response);
            $points = $isCorrect ? $question->points : 0;
            $score += $points;

            $details[] = [
                'question_id' => $question->id,
                'is_correct' => $isCorrect,
                'points_awarded' => $points,
                'points' => $question->points,
                'explanation' => $question->translation('ar')?->explanation,
            ];
        }

        $percentage = $max > 0 ? (int) round($score / $max * 100) : 0;

        return [
            'score' => $score,
            'max' => $max,
            'passed' => $percentage >= $quiz->passing_score,
            'details' => $details,
        ];
    }

    public function isCorrect(Question $question, mixed $response): bool
    {
        $answers = $question->answers;

        return match ($question->type) {
            'multiple_choice', 'true_false', 'image_selection' => $this->gradeSingleChoice($answers, $response),
            'matching' => $this->gradeMatching($answers, $response),
            'ordering' => $this->gradeOrdering($answers, $response),
            'fill_blank' => $this->gradeFillBlank($answers, $response),
            default => false,
        };
    }

    private function gradeSingleChoice($answers, mixed $response): bool
    {
        if (! is_numeric($response)) {
            return false;
        }

        $answer = $answers->firstWhere('id', (int) $response);

        return $answer?->is_correct === true;
    }

    private function gradeMatching($answers, mixed $response): bool
    {
        if (! is_array($response)) {
            return false;
        }

        $correct = $answers->where('is_correct', true)->values();

        if ($correct->isEmpty()) {
            return false;
        }

        foreach ($correct as $answer) {
            $given = $response[$answer->id] ?? null;

            if ($given === null || (string) $given !== (string) $answer->match_key) {
                return false;
            }
        }

        return true;
    }

    private function gradeOrdering($answers, mixed $response): bool
    {
        if (! is_array($response)) {
            return false;
        }

        $expected = $answers->sortBy('sort_order')->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
        $given = array_map('intval', array_values($response));

        return $given === $expected;
    }

    private function gradeFillBlank($answers, mixed $response): bool
    {
        if (! is_string($response)) {
            return false;
        }

        $normalized = Arabic::normalize($response);

        foreach ($answers->where('is_correct', true) as $answer) {
            $text = $answer->translation('ar')?->text ?? '';

            if ($normalized !== '' && $normalized === Arabic::normalize($text)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Public quiz payload for the player. Never exposes `is_correct`.
     *
     * @return array<string, mixed>
     */
    public function clientPayload(Quiz $quiz, ?string $locale = 'ar'): array
    {
        $quiz->loadMissing(['translations', 'questions.translations', 'questions.answers.translations']);

        $randomize = (bool) $quiz->randomize;

        return [
            'id' => $quiz->id,
            'title' => $quiz->translation($locale)?->title,
            'instructions' => $quiz->translation($locale)?->instructions,
            'passing_score' => $quiz->passing_score,
            'max_attempts' => $quiz->max_attempts,
            'time_limit_seconds' => $quiz->time_limit_seconds,
            'questions' => $quiz->questions->map(function (Question $question) use ($locale, $randomize) {
                $answers = $question->answers
                    ->map(fn (Answer $answer) => [
                        'id' => $answer->id,
                        'text' => $answer->translation($locale)?->text,
                        'match_key' => $question->type === 'matching' ? $answer->match_key : null,
                        'media' => $answer->media_path,
                    ])
                    ->values();

                if ($randomize) {
                    $answers = $answers->shuffle()->values();
                }

                return [
                    'id' => $question->id,
                    'type' => $question->type,
                    'points' => $question->points,
                    'prompt' => $question->translation($locale)?->prompt,
                    'media' => $question->media_path,
                    'answers' => $answers,
                ];
            })->values(),
        ];
    }
}
