<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Catalog\ContentQualityReport;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Section;
use App\Support\Arabic;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminLessonController extends Controller
{
    public function __construct(private readonly ContentQualityReport $quality) {}

    public function store(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $data = $request->validate([
            'section_id' => ['required', 'integer', Rule::exists('sections', 'id')->where('course_id', $course->id)],
            'title_ar' => ['required', 'string', 'max:255'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_fr' => ['nullable', 'string', 'max:255'],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:7200'],
            'is_preview' => ['boolean'],
        ]);

        $lesson = $course->lessons()->create([
            'section_id' => $data['section_id'],
            'sort_order' => (int) $course->lessons()->where('section_id', $data['section_id'])->max('sort_order') + 1,
            'duration_seconds' => $data['duration_seconds'] ?? 0,
            'is_preview' => (bool) ($data['is_preview'] ?? false),
            'status' => 'draft',
        ]);

        foreach (['ar' => $data['title_ar'], 'en' => $data['title_en'], 'fr' => $data['title_fr'] ?? null] as $locale => $title) {
            if (blank($title)) {
                continue;
            }

            $lesson->translations()->create([
                'locale' => $locale,
                'title' => $title,
                'title_search' => Arabic::normalize($title),
            ]);
        }

        Audit::log('lesson.created', $lesson);

        return redirect()
            ->route('admin.lessons.edit', $lesson)
            ->with('success', __('Lesson created.'));
    }

    public function edit(Lesson $lesson): Response
    {
        $this->authorize('update', $lesson->course);

        $lesson->load(['translations', 'video.subtitles', 'attachments', 'quizzes.translations', 'production', 'reviews']);

        return Inertia::render('admin/lessons/edit', [
            'lesson' => [
                'id' => $lesson->id,
                'course_id' => $lesson->course_id,
                'course_title' => $lesson->course?->translation('en')?->title,
                'section_id' => $lesson->section_id,
                'sort_order' => $lesson->sort_order,
                'duration_seconds' => $lesson->duration_seconds,
                'is_preview' => $lesson->is_preview,
                'status' => $lesson->status,
                'completion_threshold' => $lesson->completion_threshold,
                'translations' => $lesson->translations->mapWithKeys(fn ($t) => [
                    $t->locale => [
                        'title' => $t->title,
                        'description' => $t->description,
                        'script_ar' => $t->script_ar,
                        'narration_ar' => $t->narration_ar,
                        'objectives' => $t->objectives ?? [],
                        'activity_instructions' => $t->activity_instructions,
                    ],
                ]),
            ],
            'quality' => [
                'script' => $this->quality->analyse($lesson->translation('ar')?->script_ar),
                'narration' => $this->quality->analyse($lesson->translation('ar')?->narration_ar),
            ],
            'video' => $lesson->video ? [
                'id' => $lesson->video->id,
                'provider' => $lesson->video->provider,
                'provider_video_id' => $lesson->video->provider_video_id,
                'status' => $lesson->video->status,
                'security_level' => $lesson->video->security_level,
                'duration_seconds' => $lesson->video->duration_seconds,
                'subtitles' => $lesson->video->subtitles->map(fn ($track) => [
                    'id' => $track->id,
                    'locale' => $track->locale,
                    'label' => $track->label,
                    'status' => $track->status,
                    'has_file' => (bool) $track->storage_path,
                ]),
            ] : null,
            'quizzes' => $lesson->quizzes->map(fn ($quiz) => [
                'id' => $quiz->id,
                'title' => $quiz->translation('en')?->title,
                'status' => $quiz->status,
                'questions' => $quiz->questions()->count(),
            ]),
            'reviews' => $lesson->reviews->map(fn ($review) => [
                'id' => $review->id,
                'stage' => $review->stage,
                'decision' => $review->decision,
                'notes' => $review->notes,
                'decided_at' => $review->decided_at?->toDateString(),
            ]),
            'sections' => $lesson->course->sections()->with('translations')->get()->map(fn (Section $section) => [
                'id' => $section->id,
                'title' => $section->translation('en')?->title,
            ]),
        ]);
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $data = $request->validate([
            'section_id' => ['required', 'integer', Rule::exists('sections', 'id')->where('course_id', $lesson->course_id)],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:7200'],
            'is_preview' => ['boolean'],
            'completion_threshold' => ['nullable', 'integer', 'min:1', 'max:100'],
            'translations' => ['required', 'array'],
            'translations.ar.title' => ['required', 'string', 'max:255'],
            'translations.ar.description' => ['nullable', 'string', 'max:4000'],
            'translations.ar.script_ar' => ['nullable', 'string', 'max:60000'],
            'translations.ar.narration_ar' => ['nullable', 'string', 'max:60000'],
            'translations.ar.activity_instructions' => ['nullable', 'string', 'max:4000'],
            'translations.ar.objectives' => ['nullable', 'array'],
            'translations.ar.objectives.*' => ['string', 'max:255'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.en.description' => ['nullable', 'string', 'max:4000'],
            'translations.fr.title' => ['nullable', 'string', 'max:255'],
            'translations.fr.description' => ['nullable', 'string', 'max:4000'],
        ]);

        $lesson->update([
            'section_id' => $data['section_id'],
            'duration_seconds' => $data['duration_seconds'] ?? $lesson->duration_seconds,
            'is_preview' => (bool) ($data['is_preview'] ?? false),
            'completion_threshold' => $data['completion_threshold'] ?? null,
        ]);

        foreach ($data['translations'] as $locale => $values) {
            if (blank($values['title'] ?? null)) {
                continue;
            }

            $lesson->translations()->updateOrCreate(
                ['locale' => $locale],
                [
                    'title' => $values['title'],
                    'description' => $values['description'] ?? null,
                    'script_ar' => $values['script_ar'] ?? null,
                    'narration_ar' => $values['narration_ar'] ?? null,
                    'objectives' => array_values(array_filter($values['objectives'] ?? [])),
                    'activity_instructions' => $values['activity_instructions'] ?? null,
                    'title_search' => Arabic::normalize($values['title']),
                ],
            );
        }

        Audit::log('lesson.updated', $lesson);

        return back()->with('success', __('Lesson saved.'));
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $courseId = $lesson->course_id;

        $lesson->delete();
        Audit::log('lesson.deleted', $lesson);

        return redirect()
            ->route('admin.courses.curriculum', $courseId)
            ->with('success', __('Lesson deleted.'));
    }

    public function duplicate(Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $copy = $lesson->replicate(['published_at']);
        $copy->status = 'draft';
        $copy->published_at = null;
        $copy->sort_order = (int) $lesson->course->lessons()->max('sort_order') + 1;
        $copy->save();

        foreach ($lesson->translations as $translation) {
            $copy->translations()->create($translation->only([
                'locale', 'title', 'description', 'script_ar', 'narration_ar',
                'objectives', 'activity_instructions', 'title_search',
            ]));
        }

        return redirect()->route('admin.lessons.edit', $copy)->with('success', __('Lesson duplicated.'));
    }

    public function updateVideo(Request $request, Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $data = $request->validate([
            'provider' => ['required', Rule::in(['youtube', 'bunny', 'vimeo'])],
            'provider_video_id' => ['nullable', 'string', 'max:120'],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:7200'],
            'status' => ['required', Rule::in(['pending', 'processing', 'ready', 'failed'])],
        ]);

        $video = $lesson->video()->updateOrCreate(
            ['lesson_id' => $lesson->id],
            [
                'provider' => $data['provider'],
                'provider_video_id' => $data['provider_video_id'] ?? null,
                'duration_seconds' => $data['duration_seconds'] ?? $lesson->duration_seconds,
                'status' => $data['status'],
                'security_level' => $data['provider'] === 'youtube' ? 'none' : 'token',
                'processed_at' => $data['status'] === 'ready' ? now() : null,
            ],
        );

        if ($data['duration_seconds'] ?? null) {
            $lesson->update(['duration_seconds' => $data['duration_seconds']]);
        }

        Audit::log('lesson.video.updated', $video, [], [
            'provider' => $video->provider,
            'status' => $video->status,
        ]);

        return back()->with('success', __('Video settings saved.'));
    }

    public function storeSubtitle(Request $request, Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->course);

        $data = $request->validate([
            'locale' => ['required', Rule::in(['ar', 'en', 'fr'])],
            'label' => ['required', 'string', 'max:60'],
            'file' => ['required', 'file', 'mimes:vtt,srt,txt', 'max:1024'],
        ]);

        $video = $lesson->video;

        abort_unless($video, 422, __('Add a video before uploading subtitles.'));

        $path = $request->file('file')->storeAs(
            'subtitles/'.$video->id,
            $data['locale'].'.vtt',
            'local',
        );

        $video->subtitles()->updateOrCreate(
            ['locale' => $data['locale']],
            [
                'label' => $data['label'],
                'format' => 'vtt',
                'kind' => 'subtitles',
                'storage_path' => $path,
                'status' => 'ready',
            ],
        );

        return back()->with('success', __('Subtitle uploaded.'));
    }
}
