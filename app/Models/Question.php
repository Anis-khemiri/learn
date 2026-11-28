<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Question extends Model
{
    use HasTranslations;

    protected $fillable = ['quiz_id', 'type', 'points', 'sort_order', 'media_path'];

    public function translations(): HasMany
    {
        return $this->hasMany(QuestionTranslation::class);
    }

    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(Answer::class)->orderBy('sort_order');
    }

    public function correctAnswers()
    {
        return $this->answers()->where('is_correct', true)->get();
    }
}
