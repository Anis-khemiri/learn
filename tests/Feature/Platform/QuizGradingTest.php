<?php

namespace Tests\Feature\Platform;

use App\Domain\Assessment\QuizGrader;
use App\Domain\Identity\ChildSession;
use App\Models\Answer;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class QuizGradingTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    private function makeQuiz($lesson, string $status = 'published'): Quiz
    {
        $quiz = Quiz::create([
            'quizable_type' => $lesson::class,
            'quizable_id' => $lesson->id,
            'passing_score' => 70,
            'max_attempts' => 3,
            'status' => $status,
        ]);

        $quiz->translations()->create(['locale' => 'ar', 'title' => 'اِخْتِبَارٌ تَجْرِيبِيٌّ']);

        $question = Question::create([
            'quiz_id' => $quiz->id,
            'type' => 'multiple_choice',
            'points' => 2,
            'sort_order' => 1,
        ]);

        $question->translations()->create([
            'locale' => 'ar',
            'prompt' => 'مَا مَعْنَى كَلِمَةِ «اللَّهُ»؟',
            'explanation' => 'اللَّهُ هُوَ رَبُّنَا الْخَالِقُ.',
        ]);

        $correct = Answer::create(['question_id' => $question->id, 'is_correct' => true, 'sort_order' => 1]);
        $correct->translations()->create(['locale' => 'ar', 'text' => 'الْخَالِقُ']);

        $wrong = Answer::create(['question_id' => $question->id, 'is_correct' => false, 'sort_order' => 2]);
        $wrong->translations()->create(['locale' => 'ar', 'text' => 'الْمَخْلُوقُ']);

        return $quiz->refresh();
    }

    public function test_correct_answers_are_graded_on_the_server(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);
        $quiz = $this->makeQuiz($lesson);

        $question = $quiz->questions()->first();
        $correctId = $question->answers()->where('is_correct', true)->value('id');

        $result = app(QuizGrader::class)->grade($quiz, [$question->id => $correctId]);

        $this->assertSame(2, $result['score']);
        $this->assertSame(2, $result['max']);
        $this->assertTrue($result['passed']);
    }

    public function test_wrong_answers_do_not_pass(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);
        $quiz = $this->makeQuiz($lesson);

        $question = $quiz->questions()->first();
        $wrongId = $question->answers()->where('is_correct', false)->value('id');

        $result = app(QuizGrader::class)->grade($quiz, [$question->id => $wrongId]);

        $this->assertSame(0, $result['score']);
        $this->assertFalse($result['passed']);
    }

    public function test_fill_in_the_blank_ignores_tashkeel_differences(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);

        $quiz = Quiz::create([
            'quizable_type' => $lesson::class,
            'quizable_id' => $lesson->id,
            'passing_score' => 70,
            'max_attempts' => 3,
            'status' => 'published',
        ]);

        $question = Question::create(['quiz_id' => $quiz->id, 'type' => 'fill_blank', 'points' => 1]);
        $answer = Answer::create(['question_id' => $question->id, 'is_correct' => true, 'sort_order' => 1]);
        $answer->translations()->create(['locale' => 'ar', 'text' => 'الرَّحْمَنُ']);

        $result = app(QuizGrader::class)->grade($quiz->refresh(), [$question->id => 'الرحمن']);

        $this->assertSame(1, $result['score']);
    }

    public function test_client_payload_never_exposes_the_correct_answer_flag(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);
        $quiz = $this->makeQuiz($lesson);

        $payload = app(QuizGrader::class)->clientPayload($quiz, 'ar');

        $this->assertArrayNotHasKey('is_correct', $payload['questions'][0]['answers'][0]);
        $this->assertStringNotContainsString('is_correct', json_encode($payload, JSON_UNESCAPED_UNICODE));
    }

    public function test_submitting_a_quiz_stores_a_graded_attempt(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course, ['is_preview' => true]));
        $quiz = $this->makeQuiz($lesson);

        $question = $quiz->questions()->first();
        $correctId = $question->answers()->where('is_correct', true)->value('id');

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->post(route('learn.quizzes.submit', $quiz), [
                'responses' => [$question->id => $correctId],
                'time_taken_seconds' => 20,
            ])
            ->assertRedirect();

        $attempt = QuizAttempt::where('child_id', $child->id)->where('quiz_id', $quiz->id)->first();

        $this->assertNotNull($attempt);
        $this->assertSame(2, $attempt->score);
        $this->assertTrue($attempt->passed);
        $this->assertSame(1, $attempt->responses()->count());
    }

    public function test_quiz_payloads_are_not_available_before_the_quiz_is_published(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course, ['is_preview' => true]));
        $quiz = $this->makeQuiz($lesson, 'draft');

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get(route('learn.quizzes.show', $quiz))
            ->assertForbidden();
    }
}
