<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonTranslation extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'lesson_id', 'locale', 'title', 'description', 'script_ar',
        'narration_ar', 'objectives', 'activity_instructions', 'title_search',
    ];

    protected function casts(): array
    {
        return ['objectives' => 'array'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
