<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Answer extends Model
{
    use HasTranslations;

    protected $fillable = ['question_id', 'is_correct', 'sort_order', 'match_key', 'media_path'];

    protected function casts(): array
    {
        return ['is_correct' => 'boolean'];
    }

    public function translations(): HasMany
    {
        return $this->hasMany(AnswerTranslation::class);
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class);
    }
}
