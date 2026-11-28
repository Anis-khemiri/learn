<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Scene extends Model
{
    protected $fillable = [
        'lesson_id', 'sort_order', 'description_ar', 'dialogue_ar',
        'duration_seconds', 'character_refs', 'background_ref', 'asset_path',
    ];

    protected function casts(): array
    {
        return ['character_refs' => 'array'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
