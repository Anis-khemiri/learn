<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CourseTranslation extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'course_id', 'locale', 'title', 'subtitle', 'short_description',
        'description', 'objectives', 'meta_title', 'meta_description', 'title_search',
    ];

    protected function casts(): array
    {
        return ['objectives' => 'array'];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
