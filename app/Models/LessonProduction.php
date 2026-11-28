<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonProduction extends Model
{
    protected $table = 'lesson_production';

    public const STAGES = [
        'idea', 'script_draft', 'script_review', 'approved_script', 'storyboard',
        'illustration', 'animation', 'voice_recording', 'editing',
        'subtitle_preparation', 'final_review', 'ready_to_publish', 'published',
    ];

    protected $fillable = [
        'lesson_id', 'stage', 'script_owner_id', 'storyboard_notes',
        'audio_status', 'animation_status', 'subtitle_status', 'due_at',
    ];

    protected function casts(): array
    {
        return ['due_at' => 'date'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'script_owner_id');
    }
}
