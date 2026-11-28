<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonAttachment extends Model
{
    protected $fillable = [
        'lesson_id', 'type', 'title', 'file_path', 'locale',
        'is_downloadable', 'requires_enrollment',
    ];

    protected function casts(): array
    {
        return [
            'is_downloadable' => 'boolean',
            'requires_enrollment' => 'boolean',
        ];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
