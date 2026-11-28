<?php

namespace App\Domain\Media\Contracts;

use App\Models\Video;

interface VideoProvider
{
    public function key(): string;

    public function label(): string;

    /**
     * Protection level offered by the provider: none | token | drm.
     * This is surfaced honestly in the admin UI.
     */
    public function securityLevel(): string;

    public function isConfigured(): bool;

    /**
     * Resolve a playable URL for an authorised viewer. Implementations must
     * assume authorisation has already been verified by the caller.
     */
    public function playbackUrl(Video $video, ?int $childId = null): ?string;

    /**
     * @return array<int, array{locale:string, label:string, url:string}>
     */
    public function subtitleTracks(Video $video): array;
}
