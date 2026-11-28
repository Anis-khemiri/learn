<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubtitleTrack extends Model
{
    protected $fillable = [
        'video_id', 'locale', 'format', 'kind', 'label',
        'storage_path', 'provider_track_id', 'is_default', 'status',
    ];

    protected function casts(): array
    {
        return ['is_default' => 'boolean'];
    }

    public function video(): BelongsTo
    {
        return $this->belongsTo(Video::class);
    }
}
