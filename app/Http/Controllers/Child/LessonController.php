<?php

namespace App\Http\Controllers\Child;

use App\Domain\Identity\ChildSession;
use App\Domain\Learning\AccessService;
use App\Domain\Media\VideoManager;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\Quiz;
use App\Models\VideoAccessLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function __construct(
        private readonly ChildSession $childSession,
        private readonly AccessService $access,
        private readonly VideoManager $videos,
    ) {}

    public function course(Course $course): Response
    {
        $child = $this->childSession->child();

        abort_unless($this->access->canAccessCourse($child, $course), 403);

        $course->load([
            'translations',
            'sections.translations',
            'sections.lessons.translations',
            'sections.lessons.video',
            'sections.lessons.quizzes.translations',
        ]);

        $progress = LessonProgress::query()
            ->where('child_id', $child->id)
            ->whereIn('lesson_id', $course->lessons()->select('id'))
            ->get()
            ->keyBy('lesson_id');

        return Inertia::render('child/course', [
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title_ar' => $course->translation('ar')?->title,
                'title' => $course->translation(app()->getLocale())?->title,
                'description' => $course->translation('ar')?->short_description,
            ],
            'sections' => $course->sections->map(fn ($section) => [
                'id' => $section->id,
                'title_ar' => $section->translation('ar')?->title,
                'title' => $section->translation(app()->getLocale())?->title,
                'lessons' => $section->lessons->map(fn (Lesson $lesson) => [
                    'id' => $lesson->id,
                    'title_ar' => $lesson->translation('ar')?->title,
                    'title' => $lesson->translation(app()->getLocale())?->title,
                    'duration_seconds' => $lesson->duration_seconds,
                    'status' => $progress->get($lesson->id)?->status ?? 'not_started',
                    'position' => $progress->get($lesson->id)?->last_position_seconds ?? 0,
                    'quiz_id' => $lesson->quizzes->firstWhere('status', 'published')?->id,
                ])->values(),
            ])->values(),
        ]);
    }

    public function show(Request $request, Course $course, Lesson $lesson): Response
    {
        $child = $this->childSession->child();

        abort_unless($lesson->course_id === $course->id, 404);
        $this->access->ensureLessonAccess($child, $lesson);

        $lesson->load(['translations', 'video.subtitles', 'attachments', 'quizzes.translations']);

        $video = $lesson->video;
        $playbackUrl = null;
        $subtitles = [];

        if ($video) {
            $provider = $this->videos->for($video);
            $playbackUrl = $provider->playbackUrl($video, $child->id);
            $subtitles = $provider->subtitleTracks($video);

            VideoAccessLog::create([
                'user_id' => $request->user()->id,
                'child_id' => $child->id,
                'lesson_id' => $lesson->id,
                'provider' => $video->provider,
                'ip_hash' => hash('sha256', (string) $request->ip()),
                'issued_at' => now(),
            ]);
        }

        $progress = LessonProgress::firstOrCreate(
            ['child_id' => $child->id, 'lesson_id' => $lesson->id],
            ['status' => 'in_progress', 'started_at' => now()],
        );

        $ordered = $course->lessons()->where('status', 'published')->orderBy('sort_order')->pluck('id')->all();
        $index = array_search($lesson->id, $ordered, true);

        return Inertia::render('child/lesson', [
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title_ar' => $course->translation('ar')?->title,
            ],
            'lesson' => [
                'id' => $lesson->id,
                'title_ar' => $lesson->translation('ar')?->title,
                'title' => $lesson->translation(app()->getLocale())?->title,
                'description_ar' => $lesson->translation('ar')?->description,
                'objectives' => $lesson->translation('ar')?->objectives ?? [],
                'activity_instructions' => $lesson->translation('ar')?->activity_instructions,
                'duration_seconds' => $lesson->duration_seconds,
                'position' => $progress->last_position_seconds,
                'status' => $progress->status,
            ],
            'video' => $video ? [
                'provider' => $video->provider,
                'url' => $playbackUrl,
                'security' => $this->videos->for($video)->securityLevel(),
                'subtitles' => $subtitles,
                'ready' => $video->isReady(),
            ] : null,
            'attachments' => $lesson->attachments->map(fn ($attachment) => [
                'id' => $attachment->id,
                'title' => $attachment->title,
                'type' => $attachment->type,
                'url' => $attachment->is_downloadable
                    ? URL::temporarySignedRoute('media.attachments', now()->addMinutes(30), ['attachment' => $attachment->id])
                    : null,
            ]),
            'quiz' => ($quiz = $lesson->quizzes->firstWhere('status', 'published')) ? [
                'id' => $quiz->id,
                'title' => $quiz->translation('ar')?->title,
                'questions' => $quiz->questions()->count(),
            ] : null,
            'navigation' => [
                'previous' => $index !== false && $index > 0 ? $ordered[$index - 1] : null,
                'next' => $index !== false && $index < count($ordered) - 1 ? $ordered[$index + 1] : null,
            ],
        ]);
    }
}
