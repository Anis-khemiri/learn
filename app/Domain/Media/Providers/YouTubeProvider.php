<?php

namespace App\Domain\Media\Providers;

use App\Domain\Media\Contracts\VideoProvider;
use App\Models\Video;

/**
 * YouTube unlisted embed.
 *
 * WARNING: this is a prototype delivery method. The video id is visible to the
 * viewer and the embed can be shared. It provides no signed URLs, no expiry and
 * no DRM. The admin UI reports securityLevel() = "none" for this provider.
 */
final class YouTubeProvider implements VideoProvider
{
    public function key(): string
    {
        return 'youtube';
    }

    public function label(): string
    {
        return 'YouTube (unlisted) — prototype only';
    }

    public function securityLevel(): string
    {
        return 'none';
    }

    public function isConfigured(): bool
    {
        return true;
    }

    public function playbackUrl(Video $video, ?int $childId = null): ?string
    {
        if (blank($video->provider_video_id)) {
            return null;
        }

        $host = config('lma.video.youtube_nocookie', true)
            ? 'https://www.youtube-nocookie.com'
            : 'https://www.youtube.com';

        $params = http_build_query([
            'rel' => 0,
            'modestbranding' => 1,
            'playsinline' => 1,
            'iv_load_policy' => 3,
        ]);

        return $host.'/embed/'.rawurlencode($video->provider_video_id).'?'.$params;
    }

    public function subtitleTracks(Video $video): array
    {
        return $video->subtitles
            ->where('status', 'ready')
            ->map(fn ($track) => [
                'locale' => $track->locale,
                'label' => $track->label,
                'url' => $track->storage_path ? route('media.subtitles', ['track' => $track->id]) : null,
            ])
            ->filter(fn ($track) => $track['url'] !== null)
            ->values()
            ->all();
    }
}
