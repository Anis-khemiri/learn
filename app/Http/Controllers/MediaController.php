<?php

namespace App\Http\Controllers;

use App\Domain\Identity\ChildSession;
use App\Domain\Learning\AccessService;
use App\Models\LessonAttachment;
use App\Models\SubtitleTrack;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaController extends Controller
{
    public function subtitle(SubtitleTrack $track): StreamedResponse
    {
        abort_unless($track->storage_path && Storage::disk('local')->exists($track->storage_path), 404);

        return Storage::disk('local')->response($track->storage_path, null, [
            'Content-Type' => 'text/vtt; charset=utf-8',
            'Cache-Control' => 'private, max-age=300',
        ]);
    }

    public function attachment(
        Request $request,
        LessonAttachment $attachment,
        AccessService $access,
        ChildSession $childSession,
    ): StreamedResponse {
        abort_unless($attachment->is_downloadable, 403);
        abort_unless(Storage::disk('local')->exists($attachment->file_path), 404);

        if ($attachment->requires_enrollment && ! $request->user()->isAdmin()) {
            $child = $childSession->child();

            abort_unless($child && $access->canAccessLesson($child, $attachment->lesson), 403);
        }

        return Storage::disk('local')->download($attachment->file_path, basename($attachment->file_path));
    }
}
