<?php

namespace App\Domain\Media;

use App\Domain\Media\Contracts\VideoProvider;
use App\Domain\Media\Providers\YouTubeProvider;
use App\Models\Video;
use RuntimeException;

final class VideoManager
{
    /** @var array<string, VideoProvider> */
    private array $providers = [];

    public function __construct()
    {
        $this->register(new YouTubeProvider);
    }

    public function register(VideoProvider $provider): void
    {
        $this->providers[$provider->key()] = $provider;
    }

    public function for(Video $video): VideoProvider
    {
        return $this->providers[$video->provider]
            ?? throw new RuntimeException("Unknown video provider [{$video->provider}].");
    }

    public function default(): VideoProvider
    {
        return $this->providers[config('lma.video.provider', 'youtube')]
            ?? $this->providers['youtube'];
    }

    /** @return array<string, array{label:string, security:string, configured:bool}> */
    public function catalogue(): array
    {
        return collect($this->providers)->map(fn (VideoProvider $provider) => [
            'label' => $provider->label(),
            'security' => $provider->securityLevel(),
            'configured' => $provider->isConfigured(),
        ])->all();
    }
}
