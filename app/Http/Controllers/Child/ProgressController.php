<?php

namespace App\Http\Controllers\Child;

use App\Domain\Identity\ChildSession;
use App\Domain\Learning\AccessService;
use App\Domain\Learning\ProgressService;
use App\Http\Controllers\Controller;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    public function __construct(
        private readonly ChildSession $childSession,
        private readonly AccessService $access,
        private readonly ProgressService $progress,
    ) {}

    public function store(Request $request, Lesson $lesson): JsonResponse
    {
        $child = $this->childSession->child();
        $this->access->ensureLessonAccess($child, $lesson);

        $data = $request->validate([
            'position' => ['required', 'integer', 'min:0'],
            'watched' => ['nullable', 'integer', 'min:0'],
            'rate' => ['nullable', 'numeric', 'min:0.5', 'max:2'],
        ]);

        $progress = $this->progress->recordPosition(
            $child,
            $lesson,
            (int) $data['position'],
            isset($data['watched']) ? (int) $data['watched'] : null,
            (float) ($data['rate'] ?? 1),
        );

        $courseProgress = $lesson->course
            ? $this->progress->recalculateCourse($child, $lesson->course, $lesson)
            : null;

        return response()->json([
            'status' => $progress->status,
            'position' => $progress->last_position_seconds,
            'lesson_completed' => $progress->status === 'completed',
            'course_percent' => $courseProgress?->percent,
            'course_completed' => $courseProgress?->completed_at !== null,
        ]);
    }
}
