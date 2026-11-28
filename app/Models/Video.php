<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Video extends Model
{
    protected $fillable = [
        'lesson_id', 'provider', 'provider_video_id', 'playback_ref', 'status',
        'security_level', 'duration_seconds', 'thumbnail_path', 'original_filename',
        'size_bytes', 'error_message', 'processed_at',
    ];

    protected function casts(): array
    {
        return ['processed_at' => 'datetime'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function subtitles(): HasMany
    {
        return $this->hasMany(SubtitleTrack::class);
    }

    public function isReady(): bool
    {
        return $this->status === 'ready' && $this->provider_video_id !== null;
    }
}
