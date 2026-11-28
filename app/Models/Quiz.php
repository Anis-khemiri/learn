<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Quiz extends Model
{
    use HasTranslations;

    public const TYPES = [
        'multiple_choice', 'true_false', 'image_selection',
        'matching', 'ordering', 'fill_blank',
    ];

    protected $fillable = [
        'quizable_type', 'quizable_id', 'passing_score', 'max_attempts',
        'time_limit_seconds', 'randomize', 'status',
    ];

    protected function casts(): array
    {
        return ['randomize' => 'boolean'];
    }

    public function translations(): HasMany
    {
        return $this->hasMany(QuizTranslation::class);
    }

    public function quizable(): MorphTo
    {
        return $this->morphTo();
    }

    public function questions(): HasMany
    {
        return $this->hasMany(Question::class)->orderBy('sort_order');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function maxScore(): int
    {
        return (int) $this->questions()->sum('points');
    }
}
