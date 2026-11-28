<?php

namespace App\Http\Controllers\Public;

use App\Domain\Media\VideoManager;
use App\Http\Controllers\Controller;
use App\Models\Lesson;
use Inertia\Inertia;
use Inertia\Response;

class FreeLessonController extends Controller
{
    public function __invoke(VideoManager $videos): Response
    {
        $locale = app()->getLocale();

        $lessons = Lesson::query()
            ->where('is_preview', true)
            ->where('status', 'published')
            ->with(['translations', 'video.subtitles', 'course.translations'])
            ->orderBy('course_id')
            ->orderBy('sort_order')
            ->limit(6)
            ->get();

        $first = $lessons->first();
        $playbackUrl = null;

        if ($first?->video) {
            $playbackUrl = $videos->for($first->video)->playbackUrl($first->video);
        }

        return Inertia::render('public/free-lessons', [
            'lessons' => $lessons->map(fn (Lesson $lesson) => [
                'id' => $lesson->id,
                'title' => $lesson->translation($locale)?->title,
                'title_ar' => $lesson->translation('ar')?->title,
                'duration_seconds' => $lesson->duration_seconds,
                'course_slug' => $lesson->course?->slug,
                'course_title' => $lesson->course?->translation($locale)?->title,
                'has_video' => (bool) $lesson->video?->provider_video_id,
            ]),
            'playback' => $first ? [
                'lesson_id' => $first->id,
                'title_ar' => $first->translation('ar')?->title,
                'url' => $playbackUrl,
                'security' => $first->video ? $videos->for($first->video)->securityLevel() : 'none',
            ] : null,
        ]);
    }
}
